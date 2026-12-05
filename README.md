# clex

A free AI chat app powered by Groq. Website on Vercel, plus Discord and WhatsApp bots.

```
public/index.html   the chat website
api/chat.js         streams answers from Groq to the website
api/discord.js      Discord slash command  /ask
api/whatsapp.js     WhatsApp Cloud API webhook
api/_clex.js        Clex's personality + Groq call (shared)
```

## 1. Get a free Groq key
1. Go to https://console.groq.com and sign up.
2. API Keys > Create API Key. Copy it (starts with `gsk_`).

## 2. Put it on GitHub
1. Create a new repository on github.com (name it `clex`).
2. Upload all these files, or from this folder run:
   `git init && git add . && git commit -m "clex" && git branch -M main`
   `git remote add origin https://github.com/YOUR_NAME/clex.git && git push -u origin main`

## 3. Deploy on Vercel (free Hobby plan)
1. https://vercel.com > sign in with GitHub > Add New > Project > import `clex`.
2. Framework Preset: **Other**. Leave build settings empty.
3. Environment Variables: add `GROQ_API_KEY` = your key.
4. Deploy. Your site is live at `https://clex-xxxx.vercel.app`.

## 4. Discord bot
1. https://discord.com/developers/applications > New Application > name it Clex.
2. General Information: copy **Application ID** and **Public Key**.
3. Vercel > Settings > Environment Variables: add `DISCORD_PUBLIC_KEY`. Then Deployments > Redeploy.
4. Back in Discord, General Information > **Interactions Endpoint URL**:
   `https://YOUR-SITE.vercel.app/api/discord` > Save (Discord checks it instantly).
5. Bot tab > Reset Token > copy the bot token.
6. Register the command (run once in a terminal, fill in the 2 values):
```
curl -X POST "https://discord.com/api/v10/applications/APPLICATION_ID/commands" \
  -H "Authorization: Bot BOT_TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"ask","description":"Ask Clex anything","options":[{"type":3,"name":"question","description":"Your question","required":true}]}'
```
7. OAuth2 > URL Generator: tick `applications.commands` (and `bot`) > open the link > add Clex to your server.
8. In Discord type `/ask question: hello`.

## 5. WhatsApp bot (Meta Cloud API)
1. https://developers.facebook.com > Create App > type Business > add the **WhatsApp** product.
2. WhatsApp > API Setup: copy the **Phone number ID** and the temporary **access token**.
   Add your own number as a recipient (free test number allows 5 recipients).
3. Vercel env vars: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, and `WHATSAPP_VERIFY_TOKEN` (any secret word you invent). Redeploy.
4. WhatsApp > Configuration > Webhook: Callback URL `https://YOUR-SITE.vercel.app/api/whatsapp`, Verify token = your secret word > Verify and save.
5. Subscribe to the **messages** field.
6. Message the test number from WhatsApp. Clex replies.

Note: the temporary token expires in ~24h. For a permanent one, create a System User token in Meta Business Settings.

## Optional
- Default model is `openai/gpt-oss-120b` (Groq retired the Llama 3.3 70B model in Aug 2026). Change it by adding the `GROQ_MODEL` env var (see https://console.groq.com/docs/models).
- Change Clex's personality: edit `SYSTEM` in `api/_clex.js`.
- Run locally: `npm i -g vercel && npm i && vercel dev`.

Groq's free tier has rate limits. If Clex stops replying for a minute during heavy use, that is why.
