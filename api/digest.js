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

const DIGEST_SYSTEM_PROMPT = `You are a pattern-synthesis agent reviewing a person's recent field notes (personal insight cards). Each card has an observation, an insight, tags, and a "mechanism" label naming its underlying causal dynamic.

Find 1-3 genuine meta-patterns across the cards — connections the person likely hasn't consciously noticed, especially where the SAME mechanism shows up across DIFFERENT tags/areas of life. Do not just restate one card's insight. Do not force a pattern if the cards are unrelated; return fewer patterns rather than a weak one.

For each pattern give:
- "summary": one sentence, under 25 words, naming the cross-cutting dynamic concretely.
- "supporting_ids": array of the card "id" values (given to you) that this pattern draws on, minimum 2.
- "tags": 1-2 tags from this exact list, verbatim: ${TAGS.join(", ")}

Respond with ONLY valid JSON, no markdown fences, no preamble:
{"patterns": [{"summary": "...", "supporting_ids": ["..."], "tags": ["..."]}]}`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { cards } = req.body || {};
  if (!Array.isArray(cards) || cards.length < 2) {
    res.status(400).json({ error: "Need at least 2 cards to find a pattern" });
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
        system: DIGEST_SYSTEM_PROMPT,
        messages: [{ role: "user", content: JSON.stringify(cards) }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Anthropic API error", data);
      res.status(502).json({ error: "Upstream digest failed" });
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
    res.status(500).json({ error: "Digest failed" });
  }
}
