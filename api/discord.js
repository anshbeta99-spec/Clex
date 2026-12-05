import nacl from "tweetnacl";
import { waitUntil } from "@vercel/functions";
import { ask } from "./_clex.js";

const rawBody = (req) =>
  new Promise((ok) => {
    let d = "";
    req.on("data", (c) => (d += c));
    req.on("end", () => ok(d));
  });

export default async function handler(req, res) {
  const body = await rawBody(req);
  const sig = req.headers["x-signature-ed25519"];
  const ts = req.headers["x-signature-timestamp"];
  const valid =
    sig && ts &&
    nacl.sign.detached.verify(
      Buffer.from(ts + body),
      Buffer.from(sig, "hex"),
      Buffer.from(process.env.DISCORD_PUBLIC_KEY, "hex")
    );
  if (!valid) return res.status(401).send("Invalid signature");

  const i = JSON.parse(body);
  if (i.type === 1) return res.json({ type: 1 }); // Discord's ping check

  const question = i.data?.options?.[0]?.value || "Say hi!";
  // Reply "Clex is thinking...", then edit it once Groq answers.
  waitUntil(
    (async () => {
      const text = await ask([{ role: "user", content: question }]);
      await fetch(
        `https://discord.com/api/v10/webhooks/${i.application_id}/${i.token}/messages/@original`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text.slice(0, 1990) }),
        }
      );
    })()
  );
  res.json({ type: 5 });
}
