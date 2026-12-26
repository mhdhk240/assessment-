import { NextResponse } from "next/server";

export interface AiMentorReport {
  riasecOverview: string;
  repeatedThemes: string[];
  possibleStrengths: string[];
  skillsToDevelop: string[];
  valuesAndDirection: string[];
  learningAndSupport: string[];
  unclearAreas: string[];
  mentorPrompts: string[];
}

const SYSTEM_PROMPT = `You are a calm, supportive mentor-evaluation assistant.
Given a child or mentee's 5-part assessment answers (RIASEC, Skills & Evidence, Values, Learning Preferences, Dreams & Goals), return a JSON object with these exact keys:
- "riasecOverview": 2-3 clear, plain-English sentences giving a basic overview of their RIASEC Holland Code and top interest areas (only if RIASEC scores are present; otherwise state RIASEC is not completed yet).
- "repeatedThemes": 2-4 concise bullet observations of repeated interests/themes across their answers.
- "possibleStrengths": 2-4 concise bullet observations of demonstrated skills or positive habits (grounded in real examples they shared).
- "skillsToDevelop": 2-3 concise bullet observations of skills they want to improve or areas to build.
- "valuesAndDirection": 2-3 concise bullet observations about their core values, dreams, and direction.
- "learningAndSupport": 2-3 concise bullet observations about how they learn best, distractions, and support needs.
- "unclearAreas": 1-3 concise bullet notes naming any skipped, unanswered, or "not sure yet" areas (never guess!).
- "mentorPrompts": exactly 3 short, gentle conversation questions/prompts for the mentor to explore with the mentee.

Rules:
- Use simple, everyday English.
- Never judge, label, or shame the person.
- Never invent answers or claim the mentee said something they did not.
- Never treat answers as proof of fixed ability or predict their future.
- This assessment helps discover possibilities, not decide a child's future.`;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      reportText?: string;
      apiKey?: string;
    };
    const apiKey = process.env.GEMINI_API_KEY || body?.apiKey?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 503 }
      );
    }

    if (!body?.reportText || typeof body.reportText !== "string") {
      return NextResponse.json(
        { error: "Missing reportText payload." },
        { status: 400 }
      );
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: body.reportText.slice(0, 14000) }],
          },
        ],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 1400,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      return NextResponse.json(
        {
          error: "AI mentor report could not be generated.",
          status: upstream.status,
          detail: detail.slice(0, 300),
        },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";

    if (!rawText) {
      return NextResponse.json(
        { error: "Empty response from AI model." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as Partial<AiMentorReport>;
    const report: AiMentorReport = {
      riasecOverview:
        typeof parsed.riasecOverview === "string" ? parsed.riasecOverview : "",
      repeatedThemes: Array.isArray(parsed.repeatedThemes) ? parsed.repeatedThemes : [],
      possibleStrengths: Array.isArray(parsed.possibleStrengths) ? parsed.possibleStrengths : [],
      skillsToDevelop: Array.isArray(parsed.skillsToDevelop) ? parsed.skillsToDevelop : [],
      valuesAndDirection: Array.isArray(parsed.valuesAndDirection) ? parsed.valuesAndDirection : [],
      learningAndSupport: Array.isArray(parsed.learningAndSupport) ? parsed.learningAndSupport : [],
      unclearAreas: Array.isArray(parsed.unclearAreas) ? parsed.unclearAreas : [],
      mentorPrompts: Array.isArray(parsed.mentorPrompts) ? parsed.mentorPrompts : [],
    };

    return NextResponse.json({ report });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to generate AI mentor report.",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
