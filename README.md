# T/ENGINEER Portfolio

A one-page Astro portfolio built around the T/ENGINEER editorial identity.

## Start locally

```sh
npm install
npm run dev
```

## Structure

- `src/pages/index.astro` composes the one-page site.
- `src/components/` contains the page sections.
- `src/data/projects.ts` holds project entries. Add a new project there after its details are verified.
- `src/styles/global.css` contains the responsive layout, palette, typography, and motion rules.

The contact form posts to the Cloudflare Worker in `worker/index.js`. Email delivery requires the Resend setup described below.

Use real portraits and project screenshots only. Do not put private PDFs, credentials, or unapproved project material in this repository.

## Contact email

The form posts to the Cloudflare Worker at `/api/contact`. The Worker sends the enquiry to the portfolio Gmail address and requests a fixed confirmation email for the visitor. Replies to the enquiry go to the visitor, and replies to the confirmation go to the portfolio Gmail address.

Email delivery uses Resend. Create a Resend account and verify a sending domain that you control. Set `CONTACT_FROM` in `wrangler.jsonc` to an address on that domain. Set `CONTACT_TO` to the Gmail address that should receive enquiries. The sender must be on the verified domain.

Set `RESEND_API_KEY` as a Worker secret in Cloudflare. For local development, copy `.dev.vars.example` to `.dev.vars` and put the key there. Keep the local file out of Git.

Run `npm run dev` for Astro and `npm run dev:worker` in a second terminal for the local Worker. Local submissions will request real emails from Resend when a key and verified sender are configured.

To deploy after configuring the sender and Cloudflare account, run `npm run deploy`. The script builds Astro and deploys the Worker with the static site. Cloudflare Workers Builds can also use `npm run build` as the build command and `npx wrangler deploy` as the deploy command.

Resend's free plan has a daily and monthly sending limit. Each completed enquiry can use two emails. The form reports a partial result if the enquiry was accepted but the confirmation could not be sent.
