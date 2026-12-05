# Contact relay

From this folder:

```bash
npx wrangler login
npx wrangler secret put WEBHOOK_KEY
npx wrangler deploy
```

When prompted, paste the key from the routine panel in the Grok Bot app. Do not put that key in this repo.

`wrangler deploy` prints a `https://….workers.dev` URL. Paste it into `CONTACT_ENDPOINT` at the top of the script in `index.html`.

The worker accepts a POST from `https://danieljdixon1.github.io` (and `http://localhost` for testing), drops the request when the `website` honeypot is filled, rejects bodies over 5KB, and forwards `{ "name", "contact", "message" }` to `WEBHOOK_URL` with `Authorization: Bearer ${WEBHOOK_KEY}`. There is no rate limit.
