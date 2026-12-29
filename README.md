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

The contact form posts to the Cloudflare Worker in `worker/index.js`. Email delivery uses the existing Google Apps Script deployment described below.

Use real portraits and project screenshots only. Do not put private PDFs, credentials, or unapproved project material in this repository.

## Contact email

The native form posts to the Cloudflare Worker, which forwards the enquiry to the Google Apps Script web app. The script sends the enquiry to the portfolio Gmail address with the visitor as Reply-To. It then sends the visitor a short acknowledgement with the portfolio address as Reply-To. Visitors can use any email domain. Each successful enquiry uses up to two messages from the Apps Script mail quota.

To update the existing web app, copy `google-apps-script/Code.gs` into the Apps Script editor, save it and update the existing deployment to a new version. Keep the same web app URL. The Worker defaults to the URL already supplied for this project; `APPS_SCRIPT_URL` can override it. The published site cannot deliver automatically until the new script version is deployed.

Run `node --test tests/contact.test.mjs` for local tests with simulated delivery. The tests do not send email.

## Cloudflare Pages deployment

The public site is hosted at https://t-engineer-portfolio.pages.dev/.
Run `npm run deploy:pages` to build and publish the site and its contact Worker together.

The Pages project has its own production environment settings. The Worker uses the existing Apps Script web app URL by default. See the contact email section above. Worker settings in the root `wrangler.jsonc` apply to the separate Workers deployment and do not configure Pages. If the Apps Script deployment returns a sign-in page or an unexpected response, the form reports that delivery is unavailable.
