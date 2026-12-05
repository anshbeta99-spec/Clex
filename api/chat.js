import { groq } from "./_clex.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const messages = (req.body?.messages || []).slice(-20).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 4000),
  }));
  const r = await groq(messages, true);
  if (!r.ok) return res.status(502).json({ error: await r.text() });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  const reader = r.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    res.write(value);
  }
  res.end();
}
