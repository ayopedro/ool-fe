---
name: design-images
description: Plan, prompt, generate and check pictures for Oasis of Life designs (poster backgrounds, carousel scenes, thumbnails, recurring characters or objects, cut-outs), and prepare real photos and screenshots for them. Use whenever a design needs a picture made, chosen, graded or checked.
---

# Pictures for designs

Adapted from the "Making pictures" sections of "Flyer Carousel" by Koladele Olaitan (@publikphigor), from the free *Two prompts I design with* kit (publikphigor.com/gift). The kit's paid image-service sign-up is left out; this skill covers the method.

Pictures matter more than anything else on a slide. Use them with the social-carousel and youtube-thumbnail skills.

## Choose the source

1. **Real material first.** The church's own photos, and real screenshots of this site or the Connect portal (Playwright with a mocked API and `reducedMotion: 'reduce'`, framed in a phone or laptop). For Oasis of Life, prefer pictures that **aren't people-centric**: the stage and lighting, the building, details, hands without faces, open Bibles. Ask the user for photos when you need them.
2. **Graded or abstracted photos.** When a photo shows too many faces, blur it heavily into abstract light, crop to details, or duotone it in the brand palette (deep purple `#3c1076`, magenta `#e0218a`, orange `#f7941d`). Check that no face can be recognised.
3. **Generated pictures**, only if the person agrees and an image tool is available. **Never** generate the logo, text or app screens, and never use a real person's likeness without their permission.
4. **Drawn in code** (inline SVG, flat illustration) when there are no pictures and no generator.

## Writing image prompts

- **Write one style block** for the chosen look (medium, lens or line, palette, light, background) and reuse it **word for word** in every prompt, so the set matches.
- **Be specific.** Say what the subject is doing, where it is, what it's made of, where the light comes from, how close the camera is and what is out of frame. Vague prompts give everyone the same picture.
- **Plan the space for the words.** Ask for a calm, empty area exactly where the text will sit (top, bottom, left, right or a corner), and change it from slide to slide.
- **Pass references** (the person's inspiration, a product or venue photo) as reference images when the tool accepts them.
- **Generate slide 1 first,** show it, and make the rest once they like the direction. For the opening picture, offer two or three different ideas if the budget allows.
- **Recurring character or object:** generate a reference sheet first (full view, plain background), get it approved, then make each pose with the sheet as the reference.
- **Cut-outs:** ask for a flat background in a colour not in the picture (pure magenta `#FF00FF` or pure green `#00FF00`), or a transparent PNG if supported.
- **Add the words in the design (Canva or HTML), never in the picture.** Image tools misspell.
- Ask for the aspect ratio of the destination: 4:5 for feed posts, 3:4 for 1080×1440, 9:16 for stories, 16:9 for thumbnails and projector slides.
- Never generate more pictures than the slides need.

## Check every picture before using it

Look for extra fingers, spare or missing limbs, upside-down or doubled objects, wrong labels and garbled text. Redo the bad ones. Then check readability where text will sit: the area behind the words must give **4.5:1** contrast (3:1 for text over 60 px). If not, darken or lighten that area, choose a calmer crop, or move the words.

## Preparing images for Canva

- Upload exact bytes with `create-upload-url` plus a raw POST (`Content-Type: application/octet-stream`). This keeps the logo and screenshots pixel-true; the Canva generator would redraw them.
- Export backgrounds at the design size or larger (1080×1440 at 1× is enough; 2× for screenshots, so small UI text stays sharp).
- Save cut-outs and device mockups as PNG with transparency. Save photos as JPEG at quality 90 or above.
