# Notes

## Next

- **Projects** (done). GitHub cards are saved in `images/`; the X-ray project has a "Read the report" quick look (`pdf-reader.js`, any link with `data-pdf="Name"`). Could swap the cards for real screenshots or result charts later.
- **Curiosities.** Replace the placeholders with real one-line facts.
- Put it online: see "After hosting" below. (Cloudflare account made 2026-12-17; repo is `SideSideAngle/personal-website` on GitHub.)

## After hosting (do in this order)

1. **Deploy.** Cloudflare dashboard → Workers & Pages → create → connect GitHub repo → no build command,
   output folder `/` (Pages), or a `wrangler.jsonc` with `assets` (Workers). Result: `something.pages.dev` / `.workers.dev`.
2. **Test the live address.** Home, all four plates, the report viewer (PDF), fonts, hover pictures, a made-up
   address like `/nope` (should show `404.html`), and a real phone. Run Lighthouse on the live URL.
3. **Domain.** Buy `sidesideangle.dev` (Cloudflare Registrar sells at cost; `.dev` is HTTPS-only, which is fine).
   Then Custom domains → add it. HTTPS is automatic. Optionally add `www` redirecting to the bare domain.
4. **Link-preview tags in `index.html`:** make `og:image` absolute (`https://sidesideangle.dev/preview.jpg`),
   add `og:url`, `<link rel="canonical">` and the `twitter:*` tags. Then test by pasting the link into
   LinkedIn Post Inspector, X, Slack and iMessage (they cache, so test after the tags are final).
5. **`robots.txt`** (allow all, point to the sitemap) and **`sitemap.xml`** (just `/`; plates are `#` routes, not pages).
6. **Google Search Console:** add the domain, verify with a DNS record (easy since Cloudflare holds the DNS),
   submit the sitemap. Expect days to weeks before it shows up in search.
7. **Analytics:** Cloudflare → Analytics → Web Analytics → add the site. No cookies, no banner needed.
8. **Email (optional, free):** Cloudflare Email Routing, e.g. `hi@sidesideangle.dev` forwarding to Gmail, so the
   About link is not a personal Gmail address. Update the email link in About if done.
9. **Put the address everywhere:** résumé, LinkedIn, GitHub profile, X bio, email signature.
10. **Account hygiene:** turn on two-factor sign-in for Cloudflare; turn on auto-renew for the domain.
11. **Later:** real project thumbnails, remaining Curiosities pictures (below), Photography and Writing plates.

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
