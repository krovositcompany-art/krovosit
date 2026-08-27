// Server-only helper for premium image generation. Never imported by client code.

const GATEWAY = "https://ai.gateway.lovable.dev/v1";

/** Generates a square dish photo and returns it as a data URL. */
export async function generateDishImage(prompt: string) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("Missing LOVABLE_API_KEY");

  const res = await fetch(`${GATEWAY}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: "google/gemini-3.1-flash-image",
      modalities: ["image", "text"],
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    if (res.status === 429) throw new Error("RATE_LIMIT");
    if (res.status === 402 || res.status === 403) throw new Error("AI_UNAVAILABLE");
    throw new Error(`AI error ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { images?: Array<{ image_url?: { url?: string } }> } }>;
  };
  const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url ?? "";
  if (!url) throw new Error("NO_IMAGE");
  return url;
}
