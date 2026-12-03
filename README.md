# hXe website

The hXe marketing site.

- `site/index.html` is the whole website.
- `wrangler.jsonc` tells Cloudflare to publish `site/` as the `hxe-ai` project (live at hxe-ai.hxeai-sg.workers.dev).
- Every push to `main` is deployed automatically once the Cloudflare project is connected to this repository.

## Live Claude chat (not switched on yet)

`netlify/functions/chat.mts` is a ready-made `/api/chat` endpoint that sends visitor messages to Claude using the demo café's approved info. It was written for Netlify and will be adapted for Cloudflare Workers when the live chat is switched on. Until then, the website's chat uses scripted answers.
