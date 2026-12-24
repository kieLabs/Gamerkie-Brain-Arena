# Gamerkie Present — Brain & Logic Arena (23 Games Next.js Portal)

A fast, static-exportable Next.js 15 App Router cognitive gaming portal containing **23 original browser games** across 4 categories (Logic & Strategy, Memory & Focus, Math & IQ, and Word & Reflex), complete with unique 700–900 word English guides, controls tables, strategies, FAQs, JSON-LD schema, Zero-CLS AdSense slots, and Web Audio synthesis.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Static Production Build (GitHub Pages / Hostinger / Vercel)

```bash
npm run build
```

This generates the complete static website inside the `out/` folder.

## AdSense & GitHub Pages Configuration

1. In GitHub Repository **Settings → Pages**, set **Source** to **GitHub Actions**.
2. In **Settings → Secrets and variables → Actions → Variables**, add:
   - `NEXT_PUBLIC_ADSENSE_CLIENT` = `ca-pub-XXXXXXXXXXXXXXXX`
   - `NEXT_PUBLIC_SITE_URL` = `https://www.gamerkie.com`
   - `NEXT_PUBLIC_BASE_PATH` = `` (leave blank for custom root domain, or `/RepoName` for GitHub Pages subpath)
3. Update `public/ads.txt` with your real AdSense Publisher ID.
4. Replace the placeholder `slotId` strings in `src/components/HomePortal.tsx` and `src/components/GameShell.tsx` with your real numeric AdSense Ad Unit IDs.
