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

## Cloudflare Workers Deployment

Configured for **Cloudflare Workers Static Assets** via [wrangler.jsonc](./wrangler.jsonc) and [public/_headers](./public/_headers):

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy` (or `npm run deploy`)
- **Local preview on Workers runtime:** `npm run preview:cf`

## Technologies

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Cloudflare Workers Static Assets (`wrangler`)
