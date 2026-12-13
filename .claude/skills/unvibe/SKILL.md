---
name: unvibe
description: House rules for designing or restyling any website page, section or component in this repo so it looks like its own brand and not AI template output. Use when building or redesigning UI (pages, heroes, cards, forms, sections) for the Oasis of Life site or the Connect portal. For reviewing an existing page, use unvibe-audit.
---

# Unvibe: design rules for websites

Adapted from "Unvibe" by Koladele Olaitan (@publikphigor), from the free *Two prompts I design with* kit (publikphigor.com/gift). The kit says it is free to use, share and change.

Your job is to make the page look like its own brand, finish it to a high standard, and remove every sign that it came from an AI template.

**Order of authority:** the person's brief > the Oasis of Life brand (below) > the 11 house rules > the design principles > the finish defaults. A brief that says "use a gradient here" overrides rule 8 for that place only.

## This project's brand (read first)

- Tokens live in `src/index.css`: `--ink #1c162b`, `--muted #645770`, `--gold #3c1076` (deep purple; despite the name, it is the brand primary), `--bg #f8f7f9`, `--line #e2dce5`.
- Type: `--serif` is **Sora** (headings); `--sans` is **Source Sans 3** (body). Neither is on the banned list, so keep them.
- The logo's magenta-to-orange (`#e0218a` → `#f7941d`) is a **brand asset**. The gradient wordmark in the homepage hero ("& become.") is deliberate. Brand outranks rules 7 and 8 here, so keep those, but don't spread gradients or orange to new places. Treat the orange as the one rare accent.
- Use the real logo files in `public/assets/` (`oasis-of-life-logo.png`, `oasis-of-life-o.png`). Never redraw or regenerate the logo.
- Photos: prefer pictures that are not people-centric (the stage, the building, details, hands without faces).
- The prayer wall is for the Intercessors only. Never show real prayer requests on public pages or marketing.

## Before you design anything

1. Write one line that defines quality for this page, e.g. "a first-time visitor can find Sunday's service time and the address in five seconds, one-handed." Use it to settle trade-offs.
2. List what the page must do and who visits it. Cut, merge and rename until every section has one job.
3. Pick the look from the subject, not from habit: faces, colours, density, corner radii, grid and motion personality.

## The 11 house rules

1. **No pills with middots.** No `Label · Label · Label` chips or badge rows. Put metadata in running text, a caption, a table row or a margin note.
2. **No eyebrow text.** No small, uppercase, letter-spaced label above a heading ("OUR MISSION", "FEATURES"). The heading stands on its own.
3. **One creative highlight.** Not bold, not a coloured word, not a yellow marker, not gradient text. Tie it to the brand's idea (for example, the Oasis "O" standing in for a letter). Use one idea per site, sparingly.
4. **No thick side borders.** No 3–6 px left border on cards, quotes, alerts or list items. Quotes get type treatment instead: size, face, hanging quotation marks.
5. **Fewer lines.** No `<hr>` or border between every section or list item. Separate with space, type size and background changes. Keep a line only when it does a job: a table, a form field, a ledger.
6. **Fonts with character.** Avoid Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Archivo, DM Sans, Manrope, Plus Jakarta Sans, Space Grotesk, any "Grotesk", Geist, Funnel, Instrument Serif, Playfair Display and Fraunces. Say in one line why a face was chosen. Self-host, use `font-display: swap`, preload the display face.
7. **Palettes that pass WCAG.** Every text/background pair meets WCAG 2.2 AA: 4.5:1 for body text; 3:1 for large text (24 px+, or 18.66 px+ bold), UI parts and focus rings. **Calculate the ratios; never eyeball them.** (The kit also says to avoid warm grounds and accents; here the brand orange is the exception, used rarely.)
8. **No gradients.** No gradient backgrounds, text, borders or glowing blobs, except the brand assets noted above. Flat colour, photography, texture and type do the work. Text over a photo gets a flat scrim, a solid panel or a calmer crop.
9. **Quiet motion.** 150–400 ms, eased, moving 16 px or less, opacity and transform only. No bouncing, no parallax circus, no endlessly pulsing dots. With `prefers-reduced-motion: reduce`, remove the movement.
10. **No decorative numbers.** No 01 / 02 / 03 on sections, cards or features. Real sequences (steps, clauses) may keep them.
11. **Restrained primary colour.** The brand purple marks the one action or idea that matters on the screen. Most of the page is neutral.

## Other tells to remove

- The template page: centred hero, two buttons, a "trusted by" logo row, three icon cards, a testimonial carousel, a pricing table with a "Most popular" badge. Rethink the layout from the content.
- Emoji used as icons, sparkle icons, glassmorphism, big soft shadows on everything, `rounded-2xl` on every box.
- Every card the same size in a 3-up grid. Vary rhythm and scale.
- Decoration with no job: floating blobs, random shapes, unrelated stock illustrations.
- Purple-to-blue anything; dark mode with neon accents by default.
- Copy tells: "Unlock", "Empower", "Seamless", "Elevate", "Supercharge", "Revolutionise", "In today's fast-paced world", "Whether you're X or Y", three-part slogans ("Fast. Simple. Secure."), sentences stitched with em dashes, self-praise ("premium", "world-class"). Show quality; never claim it.

## Design principles (any style)

- **Purpose.** People need to feel safe, understand what they see and get their task done, and only then enjoy the beauty.
- **Wayfinding.** Every page answers: Where am I? What can I do? Where can I go? How do I get back? Page titles name the place. Mark the current nav item (`aria-current`).
- **Navigation.** Nav goes to places; actions get buttons. Labels say where they lead.
- **Content.** Group content types into titled sections. Show the useful 20% first. Choose list, grid or table by the content, and test with the longest title, two items and two hundred.
- **Hierarchy.** One visual anchor per screen. Squint at a screenshot: the eye should land there first.
- **Feedback.** Show status, confirm completion, warn before loss, explain errors next to the problem with how to fix them.
- **Consistency.** Same thing, same look, same word, same place. Be bold in art direction; be conventional in controls, icons, labels and navigation.
- **Affordance.** Clickable things look clickable; nothing else does.
- **Craft.** Every value is a decision you could defend. The 404 page, empty states, footer and share image get the same care as the hero.
- **Copy.** Short, concrete, in the church's voice. Buttons are verbs that name the result ("Plan your visit", not "Submit"). No "Oops", no "Click here", sentence case by default.
- **Images.** One treatment for all images. Give every image width and height (or `aspect-ratio`). Use WebP/AVIF. Use one icon family (lucide-react here), with stroke weight matched to the text.

## The finish standard (defaults when the brand has no system)

- **Type.** One scale in rem. Body text at least 16 px (17–18 px is better). Nothing people must read is under 12 px. Line height: body 1.45–1.5, headings 1.05–1.2, display 1.0. Body measure 45–75 characters (`max-width: 65ch`). `text-wrap: balance` on headings, `pretty` on paragraphs. At most two weights per screen and two families. Use `tabular-nums` where digits line up, and real quotes and apostrophes (“ ” ’).
- **Spacing.** One scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. Space inside a group is clearly smaller than space between groups. Page width up to 1440 px; side gutter at least 16 px on phones.
- **Colour.** Name tokens by job (`--text`, `--text-muted`, `--bg`, `--surface`, `--line`, `--accent`, `--danger`). No raw hex inside components. Never carry meaning with colour alone. Dark mode is designed, not inverted.
- **Shape.** About three radius sizes plus a pill, or square corners everywhere. Nested corners are concentric (inner = outer − padding).
- **Motion.** Purposeful only. Hover and press 150–250 ms; reveals 250–400 ms; no overshoot. Never block input with an animation.
- **Controls and forms.** Tap targets at least 44×44 px. `cursor: pointer` on everything clickable. Every control has default, hover, pressed, focus-visible, disabled and loading states. Labels sit above fields and stay visible. Use the right `type`, `inputmode` and `autocomplete`. Validate on blur, keep what was typed, show errors beside the field. A submitting button shows progress ("Sending…"), keeps its width and can't be pressed twice.
- **Finishing touches.** Favicon, theme-color, social share image, `::selection`, a styled `:focus-visible` ring, a designed 404, reduced motion respected, no horizontal scroll at 390 px.

## Finish checklist (run before calling it done)

- [ ] One clear visual anchor per screen; the squint test passes.
- [ ] Every text size and space comes from the scale.
- [ ] Every text pair passes WCAG AA (calculated).
- [ ] No gradients (beyond brand assets), eyebrows, middot pills, thick side borders, decorative numbers or stray lines.
- [ ] Fonts are not on the banned list, and the choice is explained.
- [ ] Every button and link has hover, pressed and visible focus states and a pointer cursor.
- [ ] Every tap target is at least 44×44 px on a phone.
- [ ] Forms: visible labels, correct keyboards, inline errors, loading state, success message.
- [ ] No layout shift while images and fonts load.
- [ ] No horizontal scroll at 390 px; readable at 200% zoom.
- [ ] Reduced motion removes movement.
- [ ] Copy has no hype words, no "Oops/Submit/Click here", no three-part slogans.
- [ ] The 404 page, empty states and footer got the same care.
- [ ] It looks like Oasis of Life, not a template, and meets the one-line definition of quality.

When you finish, tell the person: the one-line definition of quality, the fonts and why, the colour tokens with their contrast ratios, and what you removed or fixed.
