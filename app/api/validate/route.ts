import { NextRequest, NextResponse } from "next/server";
import { runValidationAgent } from "@/lib/research-agent";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const idea =
      typeof body.idea === "string"
        ? body.idea.trim()
        : "";

    if (!idea) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide a startup idea.",
        },
        { status: 400 }
      );
    }

    const validation =
      await runValidationAgent(idea);

    return NextResponse.json({
      success: true,
      validation,
    });
  } catch (error: any) {
    console.error("VALIDATE ERROR:", error);
  
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}