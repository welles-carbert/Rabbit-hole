# Rabbit Hole

**"How deep does your knowledge go?"**

Rabbit Hole is a free, static, daily browser trivia game where players answer 8 open-ended prompts ("Name a ___"). Any verified answer in the files counts, but rarer and more niche answers drop your pixel rabbit deeper down the shaft. Every answer comes with a verified receipt and source link.

---

## Running Locally

```bash
# Install dependencies
npm i

# Start local development server (port 3000)
npm run dev

# Run unit tests (Vitest)
npm test

# Build static production bundle into /dist
npm run build
```

---

## Deploying as a Static Site

Rabbit Hole is 100% static with zero runtime API calls, zero backend servers, and zero environment variables.

1. Run `npm run build` to produce the static bundle in `dist/`.
2. Deploy the `dist/` directory directly to **GitHub Pages**, **Vercel**, **Netlify**, or **Cloudflare Pages**.
3. Configure your site URL and contact email in `src/config.ts` (`LAUNCH_DATE`, `SITE_URL`, `CONTACT_EMAIL`).

---

## Content Pipeline & Adding Content

See `/content/README.md` for the verification pipeline laws:

- Drafts enter `/content/pending`.
- Verified answers move to `/content/approved/prompts.json`; rejected drafts move to `/content/blocked`; verification receipts go to `/content/receipts`.
- **To add or update game content:** edit `/content/approved/prompts.json` **only after verification**. Each answer requires `text`, `tier` (`"common" | "uncommon" | "rare" | "deep"`), `fact`, and `source`. The application reads exclusively from `/content/approved/prompts.json` at build time and validates entries on load.
