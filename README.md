# Dr.GoatZ | Elite Soccer Coaching & Personal Training

## Project info

Professional soccer coaching for competitive teams and personal training. Develop tactical intelligence, discipline, and elite performance.

## Getting Started

To work locally:

1. Clone the repository
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the development server:
   ```sh
   npm run dev
   ```

## Admin CMS (Cloudflare Worker + R2)

Content, version history and all uploaded images/videos live in one **R2 bucket** (`soccer`); the Worker in [worker/index.ts](./worker/index.ts) serves the API (`/api/*`) and media (`/media/*`).

- Visit `/admin` and sign in. Click **Edit ON** to edit text, images, cards and links in place.
- **Section / Layout**: add sections (text, image+text, card grid, video, CTA banner), reorder, hide or delete them.
- **Media**: upload, browse, pick and delete files. **Save** (or Ctrl+S) publishes instantly - no rebuild. **Settings** has SEO, version history (restore) and JSON backup.

### One-time Cloudflare setup
```sh
npx wrangler secret put ADMIN_PASSWORD      # required
npx wrangler secret put SESSION_SECRET      # optional (random string)
npm run deploy
```
Login email defaults to the existing admin email; override with the `ADMIN_EMAIL` var in wrangler.jsonc.

### Local development
Create `.dev.vars` (git-ignored) with `ADMIN_PASSWORD=...`, then `npm run preview:cf` (builds and runs the Worker with a local R2 simulation).
For Vite hot reload: run `npm run dev:worker` in one terminal (needs a prior `npm run build`) and `npm run dev` in another.

## Cloudflare Workers Deployment

- **Build command:** `npm run build`
- **Deploy command:** `npm run deploy`
## Technologies

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Cloudflare Workers Static Assets (`wrangler`)

