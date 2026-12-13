---
name: unvibe-audit
description: Audit an existing page, component or screenshot of the Oasis of Life site or Connect portal for signs of AI-template design, contrast failures and missing finish (focus, reduced motion, tap targets), then fix them. Use when asked to review, audit, critique or "un-AI" a page. Reports each finding as where — rule — fix.
---

# Unvibe audit

Adapted from the audit mode of "Unvibe" by Koladele Olaitan (@publikphigor), from the free *Two prompts I design with* kit (publikphigor.com/gift).

The rules being enforced are in `.claude/skills/unvibe/SKILL.md`. Read that file first. It also holds the project's brand exceptions: the logo gradient, the "& become." hero wordmark, the orange accent, Sora and Source Sans 3. Don't flag those as defects; do flag gradients or orange that spread beyond them.

## Steps, in order

1. **Search the code** in the files that make up the page (components plus their CSS in `src/**`). Patterns to look for:

   | Pattern | Rule |
   |---|---|
   | `linear-gradient`, `radial-gradient`, `background-clip: text` | 8 No gradients (judge against brand exceptions) |
   | `border-left: [3-9]px` | 4 No thick side borders |
   | `<hr`, `border-bottom`, `border-top` (judge each) | 5 Fewer lines |
   | `text-transform: uppercase` on small text, letter-spaced labels above headings | 2 No eyebrow text |
   | `·` or `•` in markup | 1 No middot pills |
   | font names from rule 6 | 6 Fonts with character |
   | `01`–`09` in headings or section labels | 10 No decorative numbers |
   | `animation: … infinite`, missing `prefers-reduced-motion`, GSAP timelines without `gsap.matchMedia` reduced-motion guard | 9 Quiet motion |
   | `transition: all` | finish standard |
   | `outline: none` without a `:focus-visible` replacement | finish standard |
   | `<img>` without `width`/`height` or `aspect-ratio` | finish standard |

   Example: `rg -n "linear-gradient|radial-gradient|background-clip:\s*text|border-left:\s*[3-9]px|text-transform:\s*uppercase|transition:\s*all|outline:\s*none|infinite" src`

2. **List every text/background colour pair** and compute its contrast ratio (WCAG relative luminance). Body text needs 4.5:1; large text (24 px+, or 18.66 px+ bold), UI parts and focus rings need 3:1. Show the numbers. A quick way: `python3 -c` with the WCAG formula, or Playwright reading `getComputedStyle`.
3. **Count where the primary purple (`--gold #3c1076`) and the orange accent are used.** Flag anything beyond the main action and the one highlight idea.
4. **Look at the page at 390 px and 1440 px wide.** Use Playwright (pre-installed; run `npm run dev` and mock `http://localhost:3000` API calls as needed, with responses wrapped as `{ data: … }`). Pass `reducedMotion: 'reduce'` to the browser context so entrance animations don't hide content in screenshots. Run the squint test. Ask: does this look like Oasis of Life, or like a template?
5. **Check copy** for hype words, "Oops/Submit/Click here", three-part slogans and invented numbers.
6. **Report** each finding as a table row: *where* (file:line or screen area), *rule* (number and name), *what to change*. Group the findings by severity: accessibility failures first, then template tells, then polish.
7. **Fix everything** (if the person asked for fixes), then run the finish checklist in the unvibe skill again and re-screenshot.

## Report back

Finish with: the one-line definition of quality you judged against, the contrast table, what was fixed, and anything you deliberately left because the brand or the brief overrides the rule.
