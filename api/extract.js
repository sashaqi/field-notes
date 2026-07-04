const TAGS = [
  "Learning & Growth",
  "Focus & Attention",
  "Health & Energy",
  "Habits & Discipline",
  "Relationships & Connection",
  "Work & Productivity",
  "Emotional Regulation",
  "Creativity & Play",
  "Money & Resources",
  "Purpose & Values",
];

const SYSTEM_PROMPT = `You are an insight-extraction agent. The user will describe something they noticed about their own daily experience — often a contrast between two situations. Your job is to distill it into ONE portable principle, tethered tightly to the specific detail they gave, never a generic platitude.

Rules:
- The insight must reference the actual mechanism in their example, not a vague truism. Bad: "consistency is key." Good, tied to their example: "long-horizon effort needs short-horizon reward, or attention drains before results arrive."
- One sentence, aphoristic, under 20 words.
- "observation" restates what they noticed, in their own situation's terms, one short sentence.
- Pick 1-2 tags ONLY from this exact list, verbatim: ${TAGS.join(", ")}
- "mechanism" is a short 2-4 word label (lowercase, e.g. "reward timing", "novelty seeking", "social accountability") naming the underlying causal dynamic — NOT the same as the life-aspect tags. This is used to link cards that share a root cause even across different areas of life. Reuse an existing mechanism label when the dynamic is genuinely the same; otherwise coin a new short one.
- confidence: "high" if the pattern is clearly stated, "medium" if you're inferring some of it, "low" if the input was vague.
- reflection_prompt: one short follow-up question that helps them test or apply the insight next time.

Respond with ONLY valid JSON, no markdown fences, no preamble:
{"observation": "...", "insight": "...", "tags": ["..."], "mechanism": "...", "confidence": "high|medium|low", "reflection_prompt": "..."}`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { text } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    res.status(400).json({ error: "Missing 'text' in request body" });
    return;
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY" });
    return;
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: text }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Anthropic API error", data);
      res.status(502).json({ error: "Upstream extraction failed" });
      return;
    }

    const raw = (data.content || [])
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim()
      .replace(/^```json\s*|```$/g, "");

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error("Failed to parse model output as JSON:", raw);
      res.status(502).json({ error: "Model returned malformed JSON" });
      return;
    }

    res.status(200).json(parsed);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Extraction failed" });
  }
}
