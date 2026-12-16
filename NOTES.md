# Notes

## Next

- **Projects** (done). GitHub cards are saved in `images/`; the X-ray project has a "Read the report" quick look (`pdf-reader.js`, any link with `data-pdf="Name"`). Could swap the cards for real screenshots or result charts later.
- **Curiosities.** Replace the placeholders with real one-line facts.
- Put it online: choose hosting and a domain. Then give `og:image` in `index.html` the full address of `preview.jpg`.

## Waiting on pictures (Curiosities)

Hover pictures and small icons are done for what exists in `images/`. Still needed, then wire in (`peek` button or `icon-*.png` + `.ico`):
- Hover: PS4 box (on "PS4"), all my CoD games (on "Call of Duty phase"), Masters lobby screenshot (on "Masters"),
  my current notebooks (on "paper notebook"), GatewaySZ from PC settings (on "named"), me and the Passat (on the car).
- Icons: Warcraft III (the others are in).
- Photography plate link at the end of the Canon sentence: "Check the Photography plate for some of my work."
  Left out until that plate exists.
- The triangle-rules graphic and the Canon photo are not mine (a web graphic and a product shot): swap for my own or credit.
- Capstone class photo shows classmates' faces: check they are fine with it, or drop that hover.

## Ideas for later

- **Words you can touch (About).** Certain words in the text react to the cursor: showing an image,
  or a small animation behind the word that reflects its context or meaning. First pictures in mind: me
  with my high school principal (astronomy class) and my Apex Legends account showing Masters rank.
  Needs a tap version for phones, and permission from the people in the pictures.
- **Writing** and **Photography** plates. They were taken out as placeholders; their old markup is in
  `personal_website_before_cleanup.zip` (next to this folder). Doorway positions used before:
  Writing at 74% / 28% (phone 73% / 27%), Photography at 61% / 72% (phone 27% / 77%). Writing is meant to be
  Markdown turned into pages by a static generator, one page per piece.
- Fewer random background dots, so that "every star is real" can be said without a caveat.

## Habits

- Commit after each change with a plain message. Check `git status` for anything private before committing.
- `tools/render-images.js` re-makes `preview.jpg` and `apple-touch-icon.png` after a name or look change.
