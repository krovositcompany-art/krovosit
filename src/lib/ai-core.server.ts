// Server-only Lovable AI Gateway helpers. Never imported by client code.

import { isBadTitle } from "./recipe-db";

const GATEWAY = "https://ai.gateway.lovable.dev/v1";

/**
 * Shared naming law for every recipe-generating prompt. Titles must be real,
 * recognisable Bangladeshi dish names — never invented or fusion titles.
 */
export const NAMING_RULE = `RECIPE NAMING LAW (highest priority)
You are an expert in authentic Bangladeshi cuisine, including regional specialities. The title MUST follow ONLY these patterns:
- Pattern 1: [ingredient] + [cooking method] — আলু ভর্তা, ডিম ভাজি, ডাল ভুনা, মাছের ঝোল.
- Pattern 2: [ingredient1] + দিয়ে + [ingredient2] + [method] — পেঁয়াজ দিয়ে আলু ভুনা, পালং শাক দিয়ে ডিম, টমেটো দিয়ে ডিম কারি.
- Pattern 3: authentic fixed Bangladeshi dish names — বিরিয়ানি, খিচুড়ি, সেমাই, শুক্তো, চটপটি, সিঙ্গারা, পান্তা ভাত, কালা ভুনা, মেজবানি গোশত, শর্ষে ইলিশ.
- Pattern 4: regional dish + method — সাতকরা দিয়ে গরুর মাংস, চিংড়ি মালাই কারি, মাছের টেঙ্গা.
REQUIREMENTS: authentic Bengali dish name only, maximum 4 words, no fusion / deconstructed / medley / surprise / smoked / modern / English adjectives / invented combinations. Any creativity belongs in \`subtitle\`, never in the title. If your name does not match a pattern, regenerate it. If nothing fits, use "[ingredient] তরকারি" or "[ingredient] ভাজি". Always return a recipe — never skip.`

/**
 * Runs `attempt` up to `tries` times, rejecting titles that are not real
 * Bangladeshi dish names. Returns the last result if all attempts are bad.
 */
export async function withGoodTitle<T extends { title: string }>(
  attempt: (n: number) => Promise<T>,
  tries = 3,
): Promise<T> {
  let last: T | undefined;
  for (let n = 0; n < tries; n++) {
    const result = await attempt(n);
    last = result;
    if (!isBadTitle(result.title)) return result;
  }
  return last as T;
}

function gatewayError(status: number, body: string) {
  if (status === 429) return new Error("RATE_LIMIT");
  if (status === 402 || status === 403) return new Error("AI_UNAVAILABLE");
  return new Error(`AI error ${status}: ${body.slice(0, 300)}`);
}

/** Responses API call for text generation (default chat model). */
export async function callResponses(input: unknown, instructions: string) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("Missing LOVABLE_API_KEY");

  const res = await fetch(`${GATEWAY}/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({ model: "openai/gpt-5.6-sol", instructions, input, stream: false }),
  });

  if (!res.ok) throw gatewayError(res.status, await res.text());

  const data = (await res.json()) as {
    output_text?: string;
    output?: Array<{
      type?: string;
      text?: string;
      summary?: Array<{ text?: string }>;
      content?: Array<{ text?: string; summary_text?: string }>;
    }>;
  };

  const pick = (keep: (t?: string) => boolean) =>
    (data.output ?? [])
      .filter((o) => keep(o.type))
      .flatMap((o) => [
        o.text ?? "",
        ...(o.content?.map((c) => c.text ?? c.summary_text ?? "") ?? []),
        ...(o.summary?.map((s) => s.text ?? "") ?? []),
      ])
      .join(" ")
      .trim();

  // 1) output_text, 2) message items, 3) reasoning summary as last resort.
  const text =
    (data.output_text ?? "").trim() ||
    pick((t) => t !== "reasoning") ||
    pick(() => true);

  return text.trim();
}

/** Chat-completions call used for multimodal (vision) input. */

/**
 * Fast, low-latency chat-completions call used by latency-sensitive features
 * (recipe generation). Additive: `callResponses` above is left untouched.
 */
export async function callFastChat(system: string, user: string) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("Missing LOVABLE_API_KEY");

  const res = await fetch(`${GATEWAY}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: "google/gemini-3.1-flash-lite",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) throw gatewayError(res.status, await res.text());

  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

export async function callVision(dataUrl: string, prompt: string) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("Missing LOVABLE_API_KEY");

  const res = await fetch(`${GATEWAY}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: "google/gemini-3.7-flash",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    }),
  });

  if (!res.ok) throw gatewayError(res.status, await res.text());

  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

export function parseJsonBlock(text: string) {
  const cleaned = text
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  return JSON.parse(start >= 0 ? cleaned.slice(start, end + 1) : cleaned);
}
