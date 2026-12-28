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

## Design tokens (spacing, corners, lines, depth)

The tokens are in `src/index.css`. `src/designTokens.test.mjs` fails the build when a stylesheet strays from them.

- **Spacing** uses a 4px grid: every padding, margin and gap is a multiple of 0.25rem. Reach for `--space-2` (0.5rem) to `--space-6` (1.5rem) first; `--space-8` and up are for sections. The same distance should mean the same relationship:
  - 0.25–0.5rem between a label and its value.
  - 0.75–1rem between items in a list.
  - 1–1.5rem inside a card.
  - 2rem or more between sections.
- **Corners** say what a thing is:
  - `--radius-badge` (0.4rem) for badges and tags.
  - `--radius-control` (0.65rem) for buttons, inputs, chips and icon buttons.
  - `--radius-card` (1rem) for cards.
  - `--radius-panel` (1.25rem) for big panels and dialogs.
  - `--radius-xs` for thin bars.
  - `--radius-round` only for switches, progress tracks and count bubbles.
  - `50%` for avatars and dots.
  - No pills on buttons, chips or badges.
- **Lines**:
  - `--line-soft` for dividers inside a card.
  - `--line` for card and panel edges (the default).
  - `--line-strong` for dashed drop zones, hover edges and unselected chips.
  - `--line-input` for anything you type into or pick from (text boxes, selects, checkboxes). It meets the 3:1 contrast that makes a control findable.
  - Brand purple (`--gold`) for selected, and `--focus` for focus.
- **Depth**:
  - `--shadow-sm` for a lift on hover.
  - `--shadow-md` for sticky bars and floating cards.
  - `--shadow-lg` for menus, popovers and dialogs.
  - `--focus-ring` for custom focus states.
  - Cards are flat with a line; don't add both a line and a big shadow.
- **Type** has eight steps, from `--text-caption` to `--text-display`. Nothing is smaller than 13px.
  - `--text-caption` (13px) for dates, hints and badges.
  - `--text-small` (14px) for meta lines and table cells.
  - `--text-ui` (16px) for buttons, inputs and navigation.
  - `--text-body` (17px) for reading text.
  - `--text-title` (20px) for card titles.
  - `--text-subheading` (24–32px) for portal and panel headings and big numbers.
  - `--text-heading` (h2) and `--text-display` (h1).
  - Only the homepage hero headline is bigger.
- **Weights** are 400 for reading, 600 for Sora headings and labels, and 700 for buttons and emphasis. Labels are sentence case, never all capitals.
- **Icons** are Lucide at three sizes, all with the standard line:
  - 16px beside small text and in badges.
  - 20px in buttons, navigation and icon buttons.
  - 24px for feature icons and cover tiles.
  - The one exception: a 12px mark inside a tiny status circle keeps `strokeWidth={3}`, which draws the same visible line.
- **Tap targets** are at least 44px (2.75rem) in both directions. When a link must look small, give it `min-height: 2.75rem` and a negative block margin so it doesn't push the layout.

## Motion

Tokens in `src/index.css`; `designTokens.test.mjs` fails on a transition with its own timing.

- **Curves:** `--ease-settle` (`cubic-bezier(0.22, 0.8, 0.2, 1)`) for things moving into place; `--ease-swap` (`cubic-bezier(0.4, 0, 0.2, 1)`) for changes in place.
- **Durations:** `--dur-press` 120ms (a press), `--dur-quick` 200ms (colour, border, shadow, opacity), `--dur-move` 320ms (lifts, small moves, dialogs), `--dur-panel` 450ms (steps, panels, reveals).
- **One main movement at a time**, and no bounce. Scroll reveals rise 12 to 16px and settle; they never float in from far away.
- **Buttons** change colour on hover and push in slightly (`scale(0.97)`) when pressed. Cards may lift 2 to 3px on hover.
- **No endless loops** except loading indicators. A "today" or "live" dot pulses three times, then rests.
- **Steps** keep their heading still while the next question slides in from the side the person is heading towards (see the welcome flow).
- **Reduced motion:** `index.css` stops every transition and animation for people who ask for less motion.
- The homepage hero's word-by-word entrance, with the Oasis "O" turning into place, is the site's one signature flourish.

## Allowed exceptions to the unvibe rules

- The logo's magenta-to-orange gradient and the gradient wordmark in the homepage hero ("& become.", orange `#f7941d` to magenta `#e0218a`, with the Oasis "O" standing in for the "o") are **brand assets**, so they are not defects. They are the only gradients on the website: panels, cards, banners and page heroes are flat colour (`--hero-wash #efe8f4` for inner-page heroes, `#21123f` for dark panels).
- Orange (`--accent`) is the one rare accent: the homepage hero's "Plan your visit" button and the poster date. Pink `#ff8ab8` is no longer used; on dark panels use the lilac `#cdbfe0` for icons and small text.
- Inner pages have no badge label above the heading, and quotes are set as large Sora type with a hanging opening quote mark, not in a box or with a side border.
- The Oasis "O" replacing a letter is the site's one creative highlight (unvibe rule 3).
- The Connect portal and the admin follow the same rules: flat panels (`#21123f` for greetings and banners), corners from the radius tokens above (only switches, progress tracks and count bubbles stay round), sentence-case labels at 13px or more, 44px tap targets and one purple focus ring. The sign-in pages reuse the website hero (photo under a flat `#140a2bcc` scrim, white Oasis logo).
- Two deliberate exceptions: calendar chips keep a thin left edge in their category colour, and admin charts that compare categories keep the colour-blind-safe set green `#0d7f62`, amber `#e09a1e`, purple `#6a4ce2`. Single-series charts and bars use brand purple `#3c1076`, and chart axes count in round steps.
- Posters and social graphics follow the social-carousel skill, not the website rules, so eyebrow labels and the middot date line on the launch posters are fine there.

## Logo and real assets

- Always use the real logo files: `public/assets/oasis-of-life-logo.png` (full logo, 708×353 RGBA) and `public/assets/oasis-of-life-o.png` (the "O" mark). **Never redraw or regenerate the logo.** Canva's design generator garbles it ("QSS LIFE"), so upload the file and place it with `add_image`.
- `public/assets/oasis-of-life-logo-white.png` (354×177) is the white logo; the website footer uses it at 120 px wide. The website header shows the RCCG emblem (`rccg-logo.png`) first, then a thin `#e2dbe7` rule, then the full colour Oasis of Life logo (48 px tall, 40 px on phones and once scrolled) in place of a typed name. Keep the RCCG emblem at the top. The "Proudly a parish of" panel uses the RCCG emblem.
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
