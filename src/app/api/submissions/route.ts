import { NextResponse } from "next/server";
import { insertSubmission, listSubmissions } from "@/lib/supabase";

export async function GET() {
  const result = await listSubmissions();
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ submissions: result.records });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      menteeName?: string;
      hollandCode?: string | null;
      completedModules?: number;
      reportData?: Record<string, unknown>;
      aiReport?: Record<string, unknown> | null;
    };

    const menteeName = body?.menteeName?.trim();
    if (!menteeName) {
      return NextResponse.json(
        { error: "Mentee name is required before sending to admin." },
        { status: 400 }
      );
    }

    if (!body?.reportData || typeof body.reportData !== "object") {
      return NextResponse.json(
        { error: "Missing reportData payload." },
        { status: 400 }
      );
    }

    const result = await insertSubmission({
      mentee_name: menteeName,
      holland_code: body.hollandCode ?? null,
      completed_modules: body.completedModules ?? 0,
      report_data: body.reportData,
      ai_report: body.aiReport ?? null,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ submission: result.record }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to save submission.",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
