import { waitUntil } from "@vercel/functions";
import { ask } from "./_clex.js";

export default async function handler(req, res) {
  // Meta calls this once to verify your webhook.
  if (req.method === "GET") {
    const { "hub.mode": mode, "hub.verify_token": token, "hub.challenge": challenge } = req.query;
    return mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN
      ? res.status(200).send(challenge)
      : res.status(403).end();
  }

  const msg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (msg?.type === "text") {
    waitUntil(
      (async () => {
        const reply = await ask([{ role: "user", content: msg.text.body }]);
        await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: msg.from,
            text: { body: reply.slice(0, 4000) },
          }),
        });
      })()
    );
  }
  res.status(200).end();
}
