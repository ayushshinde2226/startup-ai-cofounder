import { NextRequest, NextResponse } from "next/server";
import {
  COHERE_CHAT_MODERN,
  cohere,
  extractChatText,
} from "@/lib/cohere";
import {
  STARTUP_ADVISOR_SYSTEM_PROMPT,
  buildUserPrompt,
} from "@/lib/prompt";
import type { ResearchResult } from "@/types/startup";

function parseResearch(body: unknown): ResearchResult | undefined {
  if (!body || typeof body !== "object" || !("research" in body)) {
    return undefined;
  }

  const research = (body as { research: unknown }).research;

  if (!research || typeof research !== "object") {
    return undefined;
  }

  const r = research as Partial<ResearchResult>;

  if (
    typeof r.marketSize !== "string" ||
    !Array.isArray(r.competitors) ||
    !Array.isArray(r.trends)
  ) {
    return undefined;
  }

  return {
    marketSize: r.marketSize,
  
    competitors: r.competitors.filter(
      (c): c is string => typeof c === "string"
    ),
  
    trends: r.trends.filter(
      (t): t is string => typeof t === "string"
    ),
  
    mvpFeatures: Array.isArray(r.mvpFeatures)
      ? r.mvpFeatures.filter(
          (f): f is string => typeof f === "string"
        )
      : [],
  
    roadmap: Array.isArray(r.roadmap)
      ? r.roadmap.filter(
          (x): x is string => typeof x === "string"
        )
      : [],
      teamRequirements: Array.isArray(r.teamRequirements)
  ? r.teamRequirements.filter(
      (x): x is string => typeof x === "string"
    )
  : [],
  timeline: Array.isArray(r.timeline)
  ? r.timeline.filter(
      (x): x is string => typeof x === "string"
    )
  : [],
  };
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.COHERE_API_KEY) {
      return NextResponse.json(
        { success: false, error: "COHERE_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    const targetMarket =
      typeof body.targetMarket === "string" ? body.targetMarket.trim() : "";
    const research = parseResearch(body);
    const pdfText = body.pdfText || "";
    const startupInput =
    message || pdfText;

    if (!message && !pdfText) {
      return NextResponse.json(
        {
          success: false,
          error: "Please describe your startup idea or upload a PDF."
        },
        { status: 400 }
      );
    }

    const response = await cohere.chat({
      model: COHERE_CHAT_MODERN,
      messages: [
        { role: "system", content: STARTUP_ADVISOR_SYSTEM_PROMPT },
        {
          role: "user",
          content: buildUserPrompt(startupInput, targetMarket, research),
        },
      ],
    });

    const reply = extractChatText(response);

    if (!reply) {
      return NextResponse.json(
        { success: false, error: "No response generated." },
        { status: 502 }
      );
    }
    return NextResponse.json({ success: true, reply });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
