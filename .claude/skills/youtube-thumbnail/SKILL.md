---
name: youtube-thumbnail
description: Design YouTube thumbnails (1280×720) for Oasis of Life videos such as sermons, livestreams, testimonies and event recaps. Covers pairing the picture with the title, one idea per picture, legible type at phone size, safe zones, and checking at small sizes. Use for any video thumbnail or cover image.
---

# YouTube thumbnails

Adapted from the YouTube thumbnail section of "Flyer Carousel" by Koladele Olaitan (@publikphigor), from the free *Two prompts I design with* kit (publikphigor.com/gift).

The general rules in `.claude/skills/social-carousel/SKILL.md` apply (brief, look, readability, storyboard gate, Oasis of Life defaults). Where they differ, **this skill wins**. Skip the swipe cue and the last slide.

## Start with the video

Ask what happens in it, who it's for, whether it has a title yet, and whether the person on camera (a pastor or speaker) should appear. Get a real photo or a frame from the video, with their permission. If there's no title, offer three. **Never promise something the video doesn't show.** For sermons, that means don't sensationalise the message.

## Rules

- **Title and picture are a pair.** The title sits right under the thumbnail, so don't print it again on the picture. One raises the question; the other makes people need the answer.
- **One idea per picture.** Find the most striking true moment and show it at its peak: a gesture mid-sentence, a symbol from the message (an open door, a spring in dry ground), two things that belong together in a surprising way. Use one main subject, large; two at most, when the point is the contrast.
- **Offer three different ideas** when the direction is open, each with its own picture, words and title. Three crops of one idea don't count.
- **Few words, set large.** None to about six. On a 1280 px frame, words people must read are **90 px or more**. Put weight or colour on one word if it helps. Choose font and colour for the story: a tender testimony and a youth-night recap shouldn't share lettering. Avoid thin strokes.
- **Plain contrast.** Words sit on a calm part of the picture; the subject stands clear of the background. An arrow, circle or label is fine when it points at something people would miss.
- **Leave YouTube's corner free.** The running time covers the bottom right: keep words, faces and the key object out of a **200×90 px** box there. Keep text **48 px** from every edge.
- **Faces.** A real expression that fits the moment, with the eyes easy to see. Not every thumbnail needs a face, and not every face needs an open mouth.
- **A channel's set.** Give a series (for example, the Sunday sermon series) one or two things in common, such as a font, a colour or where the words sit, and let the pictures differ. Keep the Oasis of Life logo small and consistent.

## Check it small

In the storyboard, show every thumbnail three ways:

1. large, at 1280×720;
2. at **320 px wide**, with a dark running-time label in the bottom right and the title underneath;
3. at **160 px wide**.

If the idea or the words are lost at 160 px, simplify: take something out.

## Build and export

- **In Canva:** create a 1280×720 design in the Oasis of Life folder, and follow the social-carousel Canva steps.
- **As HTML:** use `.claude/skills/social-carousel/template.html` with `--w: 1280px; --h: 720px` and `W = 1280, H = 720`. `SCALE = 2` saves 2560×1440. If YouTube says the file is too large, set `SCALE = 1`. For the small previews, add copies as a `.cell` with `style="--scale:.25"` (320 px) or `style="--scale:.125"` (160 px) holding the same slide with `class="slide preview"`. The exporter skips anything marked `preview`.
- If generating a picture, ask for 16:9 (see design-images).

Ask for it like this: "Make a YouTube thumbnail for Sunday's sermon on Isaiah 43:19. Give me three ideas."
