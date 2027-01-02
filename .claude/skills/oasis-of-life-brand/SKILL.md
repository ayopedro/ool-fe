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

- The logo's magenta-to-orange gradient and the gradient wordmark in the homepage hero ("& become.", orange `#f7941d` to magenta `#e0218a`, with the Oasis "O" standing in for the "o") are **brand assets**, so they are not defects. They are the only gradients on the website: panels, cards, banners and page heroes are flat colour (`--hero-wash #efe8f4` for inner-page heroes, `#21123f` for dark panels).
- Orange (`--accent`) is the one rare accent: the homepage hero's "Plan your visit" button and the poster date. Pink `#ff8ab8` is no longer used; on dark panels use the lilac `#cdbfe0` for icons and small text.
- Inner pages have no badge label above the heading, and quotes are set as large Sora type with a hanging opening quote mark, not in a box or with a side border.
- The Oasis "O" replacing a letter is the site's one creative highlight (unvibe rule 3).
- The Connect portal and the admin follow the same rules: flat panels (`#21123f` for greetings and banners), corners of 0.65rem on controls and 0.4rem on badges (only switches, progress tracks and count bubbles stay round), sentence-case labels at 13px or more, 44px tap targets and one purple focus ring. The sign-in pages reuse the website hero (photo under a flat `#140a2bcc` scrim, white Oasis logo).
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

- Launch date: **Sunday 3 January 2027**, on the existing domain, rccgsouthampton.org. Never print the URL as text on a poster; the launch-day poster carries it only as a QR code.
- Canva folder: **"Oasis of Life – Website Launch Posters"** (`FAHdoamcjTM`). File all poster work there and keep the PNGs in `posters/` in this repo.
- The current style is **3D purple** (titles end "(3D purple)"). The earlier editorial designs (teaser `DAHdoaIXH-4`, blurred light and laptops) are kept for reference only; don't make new pieces in that style.

### The 3D purple style

- 1080×1440. Flat deep-purple `#3c1076` studio backdrop with a soft gradient floor. Glossy, animated-film 3D characters stand on a round orange plinth, with a few small floating glossy icons that fit the topic.
- Fixed text layout, the same in every design:
  - The white Oasis logo at the top left (left 80, top 70, 136×68).
  - A label at the top right: 24 px bold white, right-aligned, top 88, as "Topic · Detail".
  - The headline: Sora bold 92 px white, two lines, left 76, top 190.
  - The quote: 32 px `#e6dcf5`, left 80, top 392. It is either a short quote from a character with the name in bold ("— Jack"), or a plain fact line with its key part in bold.
  - The date line: "SPRINGS UP · 03.01.27", 24 px bold, spaced capitals, at the bottom left (top 1356), with the date in orange `#f7941d`.
- Feature posters show a real phone screenshot (see "Taking screenshots") in a tilted phone on one side, with the character on the other, facing it. Countdown, Christmas and launch posters have no phone.
- Every poster must pass these checks: text at least 24 px, contrast at least 4.5:1 for every text box against the background (darken the floor behind the date line if needed), and 60 px safe margins. Measure contrast on the final background; don't guess.

### The characters

All four are made up. Keep their looks exactly:

- **Kemi**: Nigerian-British woman in her mid-30s, orange headwrap, small magenta earrings, deep purple cardigan over a lilac top, dark trousers.
- **Emeka**: Nigerian-British man in his late 30s, short black hair, neat short beard, lilac shirt with the sleeves rolled up, charcoal trousers, navy trainers.
- **Jack**: white British teenager of about 16, curly brown hair, purple hoodie, lilac headphones round his neck, light-blue jeans, white trainers.
- **Elder John**: Caribbean-British man in his 70s, short grey hair and beard, glasses, purple cardigan, lilac shirt, magenta tie, grey trousers, wooden walking stick.

Three more joined in December 2026, so the church family looks as multicultural as it is. Use them from No. 13 on, and keep their looks the same once their first scene is made (then save that scene's media ID here as a reference):

- **Wei**: Chinese university student in Southampton, about 20, short straight black hair, round glasses, orange puffer jacket over a lilac jumper, dark jeans, white trainers, a backpack.
- **Marek**: Polish-British dad in his early 40s, short light-brown hair, trimmed stubble, purple quarter-zip jumper, grey chinos, brown boots; often with his toddler daughter (made up too).
- **Auntie Ama**: Ghanaian-British grandmother in her 60s, warm smile, kente-print headwrap and wrapper in purple, orange and gold, a lilac blouse, gold earrings. Full name on screens: Ama Boateng (made up).

Reference scene for all three: the Boxing Day scene `MAHe0uOpr84` (Marek's daughter is Zosia). Auntie Ama alone: `MAHfA7HcZjM`. All seven together: `MAHfA6J3fvQ`. Pass the reference along with the two above when generating them again.

Generate scenes with Canva's `generate-image` (`PORTRAIT_3_4`), passing both references `MAHdsZ4orCY` and `MAHdsY497WY`. In the prompt:

- Name each character and describe them again.
- Say which side of the frame they stand on, and leave the other side and the top 35% as empty plain purple.
- Ask for no text, no logos and no phone. The phone and all text are added afterwards.

### Making a poster

1. Copy the closest existing design with `copy-design`. The text element IDs stay the same in every copy, so you only replace the text.
2. Get the scene at 2160×2880: put the generated image on a temporary page as its background, then export that page at width 2160.
3. Build the background locally at 2160×2880:
   - Composite the phone screenshot in.
   - Darken the lower left under the date line if the contrast check needs it.
   - Check the contrast.
4. Upload the background with `create-upload-url`, then `set_background` on the poster page.
5. Remove the temporary page, set the label, headline, quote and title, and check there are no layout warnings.
6. Commit the design, export it as a PNG at width 1080, file it in the folder and save it to `posters/`.

### Designs so far

- **Features:**
  - No. 01 Connect `DAHdsYFlsYs`
  - No. 02 Prayer `DAHdsRJZX2o`
  - No. 03 Testimonies `DAHdst8QMbY`
  - No. 04 Fellowships `DAHdsV5IRRY`
  - No. 05 Departments `DAHdt1j37S4`
  - No. 06 Children `DAHeJ2ixVK4` (current: parents can share a child's birthday with the church). The older `DAHdt9FCKhU` ("Only we can see the children's details") is out of date.
  - No. 07 Help Bank `DAHdt01O6Rw`
  - No. 08 Bible & trivia `DAHdt-HjfOA`
  - No. 09 Calendar & reminders `DAHdtyo0Plo`
  - No. 10 Privacy `DAHdukAwjG8`
  - No. 11 Groups `DAHeoJnAMAA` (current: Kemi, "It feels like I’ve always been part of it."; the earlier "One tap and I was in." is `DAHeoBw9XDA`; made-up sample groups only, and not "Prayer Warriors", which the church doesn't have as a group)
  - No. 12 Our new website `DAHeoIQdaC4` (Jack; the phone shows the public homepage)
  - No. 13 Celebrations `DAHfAvhBtfk` (Auntie Ama on her birthday; the phone shows her own feed with the birthday banner and members' wishes)
  - No. 14 Recognition `DAHfGIhyzUs` (Wei; the phone shows the Community recognition feed with his made-up thank-you to Tunde Bakare, plus a department and a house fellowship; Wei's scene `MAHfGC-Mk8U`)
  - No. 15 Ask a question `DAHfHSahAIs` (Marek with Zosia on his shoulders; the phone shows the Ask a question form, pastor chosen, with a made-up question; scene `MAHfHZ94ONY`). Still without a poster: Give (would need bank details, so avoid) and People.
- **Extras:**
  - Rotas, for the workers group `DAHduiR4FDM`
  - Sunday school quizzes `DAHdvEjsMZM` (the shared-link quizzes, not the manuals)
  - Counselling `DAHdvMprZmo`
- **Countdown:**
  - 3 days, Elder John `DAHduteNWDk`
  - 2 days, Kemi `DAHdupac17w`
  - 1 day, Jack `DAHdurhGIeA`
- **Launch day:** all four characters and a QR code to rccgsouthampton.org `DAHdvPE6DSc`. A QR code goes on a white rounded card with "Scan to join" above it. Check that it decodes from the exported PNG. Landscape (1920 × 1080, laptop showing the website homepage, characters in front, QR card on the left) `DAHeNQu4WlA`.
- **Seasonal:** Christmas `DAHduhsaqO8`; Christmas carols (today, 6pm at the church) `DAHeJ9J3K3A`; Boxing Day (Auntie Ama, Marek and Zosia, Wei) `DAHe0klehtg`; Happy New Year (all seven with sparklers, Isaiah 43:19) `DAHfA-sBL24`.
- **2027 church theme** "Year of Perfection & Discipleship" (16:9) `DAHfe0-o28Y`: all seven characters climbing a glowing staircase towards light; Colossians 1:28 (KJV). The website is on a dark pill at the bottom (the user asked for the URL as text here). Scene `MAHfe0ILT_o`. **Official scripture version** (use this one) `DAHfe-oKQGM`: Psalm 138:8 (NKJV), "The LORD will perfect that which concerns me; Your mercy, O LORD, endures forever; Do not forsake the works of Your hands." **Final, sharp versions (use these):** 16:9 HD `DAHfe5uL_0E` (upscaled scene `MAHfewA_E38`, export 3840 wide) and square `DAHfe3btWKs` (square scene `MAHfe-1UlE0`, upscaled `MAHfewJubRE`, export 2160). Footer reads "RCCG Oasis of Life, Southampton · rccgsouthampton.org". Generated scenes are low-res: always run Canva upscale-image before using one as a full-page background.
- Every poster goes out with a short caption for WhatsApp and Instagram.
