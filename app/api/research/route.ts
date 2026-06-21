import { NextRequest, NextResponse } from "next/server";
import { runResearchAgent } from "@/lib/research-agent";

export async function POST(req: NextRequest) {
  try {
    if (!process.env.TAVILY_API_KEY) {
      return NextResponse.json(
        { success: false, error: "TAVILY_API_KEY is not configured." },
        { status: 500 }
      );
    }

    if (!process.env.COHERE_API_KEY) {
      return NextResponse.json(
        { success: false, error: "COHERE_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const idea = typeof body.idea === "string" ? body.idea.trim() : "";
    const targetMarket =
      typeof body.targetMarket === "string" ? body.targetMarket.trim() : "";

      const pdfText = body.pdfText || "";
      console.log({
        idea,
        targetMarket,
        pdfText,
      });

      if (!idea && !pdfText) {
        return NextResponse.json(
          {
            success: false,
            error: "Please provide a startup idea or upload a PDF."
          },
          { status: 400 }
        );
      }

    if (!targetMarket) {
      return NextResponse.json(
        { success: false, error: "Please provide a target market." },
        { status: 400 }
      );
    }

    const startupInput =
  idea || pdfText;
const research = await runResearchAgent(
  startupInput,
  targetMarket
);

    return NextResponse.json({ success: true, research });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
