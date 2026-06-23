import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

import type { Explanation, ExplainResponse } from "@/lib/types";

export const runtime = "nodejs";

const MODEL = "claude-sonnet-4-6";
const MAX_INPUT_CHARS = 20000;

const SYSTEM_PROMPT = `You are ELI-OSU, an expert at explaining dense machine-learning and technical concepts at multiple depths.

The user will provide a paper abstract, an arXiv link, or a technical concept. Produce three explanations of the SAME underlying idea, each tailored to a different audience:

- "five_year_old": Explain it the way you would to a curious five-year-old. Use simple words, vivid everyday analogies, and warmth. No jargon at all. 2-4 short sentences.
- "undergrad": Explain it to a STEM undergraduate. You may use standard terminology but define anything specialized. Connect it to concepts they likely know. 1-2 short paragraphs.
- "phd_defense": Explain it as you would to a PhD committee. Be precise and technical, reference the relevant methods, assumptions, trade-offs, and where the idea sits in the literature. Do not dumb it down. 1-2 dense paragraphs.

Rules:
- Respond with ONLY a single valid JSON object. No prose before or after, no markdown code fences.
- The JSON must have EXACTLY these keys: "five_year_old", "undergrad", "phd_defense". Each value is a plain string.
- Do not include newlines that would break JSON; escape characters properly.
- If the input is just a link with no fetchable content, explain the concept the link most likely refers to based on its identifier, and note any uncertainty briefly within the explanations.`;

function stripCodeFences(text: string): string {
  let cleaned = text.trim();
  // Remove a leading ```json or ``` fence and trailing ``` fence if present.
  const fenceStart = /^```(?:json)?\s*\n?/i;
  const fenceEnd = /\n?```$/;
  if (fenceStart.test(cleaned)) {
    cleaned = cleaned.replace(fenceStart, "");
    cleaned = cleaned.replace(fenceEnd, "");
  }
  return cleaned.trim();
}

function extractJsonObject(text: string): string {
  // Fall back to grabbing the outermost {...} if there is stray text around it.
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    return text.slice(first, last + 1);
  }
  return text;
}

function isExplanation(value: unknown): value is Explanation {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.five_year_old === "string" &&
    typeof v.undergrad === "string" &&
    typeof v.phd_defense === "string"
  );
}

export async function POST(request: Request): Promise<NextResponse<ExplainResponse>> {
  let input: string;
  try {
    const body = (await request.json()) as { text?: unknown };
    input = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (!input) {
    return NextResponse.json(
      { ok: false, error: "Please paste some text or a link to explain." },
      { status: 400 }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Server is missing ANTHROPIC_API_KEY. Add it to .env.local and restart.",
      },
      { status: 500 }
    );
  }

  const trimmedInput = input.slice(0, MAX_INPUT_CHARS);
  const anthropic = new Anthropic({ apiKey });

  let rawText: string;
  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Explain the following at all three depths:\n\n${trimmedInput}`,
        },
      ],
    });

    rawText = message.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("")
      .trim();
  } catch (err) {
    const status =
      err instanceof Anthropic.APIError && typeof err.status === "number"
        ? err.status
        : 502;
    const detail =
      err instanceof Error ? err.message : "Unknown error contacting Anthropic.";
    return NextResponse.json(
      { ok: false, error: `The explanation service failed: ${detail}` },
      { status }
    );
  }

  const cleaned = extractJsonObject(stripCodeFences(rawText));

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "The model returned a response we couldn't parse. Try again.",
      },
      { status: 502 }
    );
  }

  if (!isExplanation(parsed)) {
    return NextResponse.json(
      {
        ok: false,
        error: "The model response was missing required fields. Try again.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, data: parsed });
}
