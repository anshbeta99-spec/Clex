// Clex's brain: shared by the website, Discord and WhatsApp.
export const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

export const SYSTEM =
  "You are Clex, a fast, friendly and genuinely helpful AI assistant. " +
  "Be clear and concise, explain things simply (the user is often a student), " +
  "and put code in markdown code blocks.";

export function groq(messages, stream = false) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: SYSTEM }, ...messages],
      temperature: 0.7,
      max_tokens: 1024,
      stream,
    }),
  });
}

export async function ask(messages) {
  try {
    const r = await groq(messages);
    const d = await r.json();
    return d.choices?.[0]?.message?.content || "Clex hit a snag. Try again in a moment.";
  } catch {
    return "Clex couldn't reach Groq. Try again in a moment.";
  }
}
