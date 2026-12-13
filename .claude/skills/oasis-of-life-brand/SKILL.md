---
name: oasis-of-life-brand
description: Brand facts, assets and rules for RCCG Oasis of Life Southampton (this repo's website and Connect portal), covering colours, fonts, logo files, photo and privacy rules, the website-launch poster series and the Canva workflow. Read it before any design work in this repo, alongside the global unvibe, unvibe-audit, social-carousel, youtube-thumbnail and design-images skills; where they differ, this skill wins.
---

# Oasis of Life brand notes

These notes override the general design skills for anything made for RCCG Oasis of Life Southampton, whether pages, posters, carousels, thumbnails or pictures.

## Colours and type

- Tokens live in `src/index.css`: `--ink #1c162b`, `--muted #645770`, `--gold #3c1076` (deep purple; despite the name, it is the brand primary), `--bg #f8f7f9`, `--line #e2dce5`.
- Logo accent: magenta `#e0218a` to orange `#f7941d`. On dark designs, the lilac text colours `#cdbfe0` and `#e6dcf5` work well.
- Fonts: **Sora** for headings (`--serif`) and **Source Sans 3** for body (`--sans`). Neither is on unvibe's banned list, so keep them.
- Icons: lucide-react.

## Allowed exceptions to the unvibe rules

- The logo's magenta-to-orange gradient and the gradient wordmark in the homepage hero ("& become.", with the Oasis "O" standing in for the "o") are **brand assets**, so they are not defects. Don't spread gradients or the orange to new places on the website; treat the orange as the one rare accent.
- The Oasis "O" replacing a letter is the site's one creative highlight (unvibe rule 3).
- Posters and social graphics follow the social-carousel skill, not the website rules, so eyebrow labels and the middot date line on the launch posters are fine there.

## Logo and real assets

- Always use the real logo files: `public/assets/oasis-of-life-logo.png` (full logo, 708×353 RGBA) and `public/assets/oasis-of-life-o.png` (the "O" mark). **Never redraw or regenerate the logo.** Canva's design generator garbles it ("QSS LIFE"), so upload the file and place it with `add_image`.
- On dark backgrounds, use the logo in white (keep the alpha, set RGB to white) with no white box behind it. Keep it small and quiet: about 136 px wide at 60% opacity on a 1080 px poster.
- App and website screens are real screenshots, never redrawn.

## Photos and privacy

- Most pictures should **not be people-centric**: the stage and lighting, the building, details, hands without faces, open Bibles. When a photo shows a congregation, blur it heavily into abstract light or crop to details. The existing photos are in `public/assets/` (for example `church-cross-section-left-back-2000.jpg` and `church-cross-section-right-back-2000.jpg`).
- **Prayer requests are private.** The prayer wall (`/portal/prayer-wall`) is for the Intercessors only. Never show real or realistic prayer requests in marketing; use the public `/prayer` page instead.
- Sample people in screenshots must be made up.
- For sermons and testimonies, don't sensationalise the message, and use a speaker's photo only with their permission.

## Taking screenshots of this app

- Run `npm run dev` (Vite, port 5173), with `VITE_API_URL=http://localhost:3000` in `.env.local` (git-ignored).
- In Playwright, intercept `http://localhost:3000/**` and wrap every response as `{ data: … }`. The portal needs at least `auth/me`, `question-bank/access` → `{ audiences: [] }`, `members/celebrations` (an array), `feed`, `members/me`, `trivia/me`, `bible/verse-of-the-day`, `notifications` and `groups/mine`. Auth tokens go in sessionStorage under `ool-auth-tokens`.
- Pass `reducedMotion: 'reduce'` to the browser context. The homepage hero animates its words in with GSAP, and a frozen clock or an early screenshot will cut off "A place to".
- Phone shots: 390×844 at 3×. Desktop: 1440×900 at 2×.

## Website launch poster series (Canva)

- Launch date: **3 January 2027**. The site stays on the existing domain, rccgsouthampton.org, and the URL is left off the posters for now.
- Canva folder: **"Oasis of Life – Website Launch Posters"** (`FAHdoamcjTM`). File all launch work there.
- Designs (1080×1440):
  - Teaser: "Something is springing up.", with Isaiah 43:19 and the homepage on a laptop (`DAHdoaIXH-4`).
  - No. 01 Connect: "Your church, in your pocket." (`DAHdobEOTco`).
  - No. 02 Prayer: "You don't have to carry it alone." (`DAHdoSv02II`).
- Style: editorial and immersive. Blurred-light purple backgrounds, big Sora headlines, a short orange rule before a spaced-capitals label, thin hairlines, phones bleeding off the bottom-right edge, and **no pill or capsule shapes**.
- Signature date line: "SPRINGS UP · 03.01.27", with the date in orange `#f7941d`. Keep new pieces in this family.
