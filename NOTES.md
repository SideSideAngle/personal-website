# Notes

## Next

1. **Check Web Analytics really counts visitors.** Open the site on a phone using mobile data (not Wi-Fi),
   then look at Cloudflare → Web Analytics for the last hour, and see if visitors / page views went up by about 1.
   Give it up to an hour. If nothing shows, the page needs Cloudflare's script snippet added before `</body>`
   in `index.html` (and `404.html` if 404s should count). A fetch of the page showed no script, so this is unconfirmed.
   Cloudflare's other "Analytics" tabs (DNS → Analytics, domain Analytics) count every request, bots included.
2. **Put the address everywhere:** résumé, LinkedIn, GitHub profile, X bio, email signature.
3. **Re-check link previews without `?v=2`** in Slack and Discord (they cache; the new tags work with `?v=2`).
   Also LinkedIn Post Inspector and iMessage.
4. **Google Search Console follow-up (check back about 2026-12-19, then again in a week or two).** Verified and
   sitemap submitted 2026-12-17; it said "processing, check back in a day or so". Look at Indexing → Pages for the
   home page (fix only if it reports an error; new domains take days to weeks to be indexed), and later at
   Performance for what people searched. Search for my name occasionally. The verification TXT record in
   Cloudflare DNS must stay.
5. **Email routing (optional, free).** Cloudflare → the domain → Email → Email Routing: create e.g.
   `hi@sidesideangle.dev` forwarding to my Gmail (Cloudflare adds the MX records and asks me to confirm a
   verification email). It only receives; replies from Gmail still show the Gmail address unless "send as" is set up.
   Then change the email link in About (top `.links` and bottom `.links.end` in `index.html`) and the résumé.
6. **Phone:** consider dropping the "Chart only" option on phones (it works, but may not be needed there).

## How it is hosted

- Cloudflare Workers (static assets). Repo `SideSideAngle/personal-website`; every push to `main` deploys in about a minute.
- Config lives in `wrangler.jsonc` (serve this folder, show `404.html` for unknown addresses; deploy command is
  plain `npx wrangler deploy`) and `.assetsignore` (files in the repo that must not be public: README, NOTES, `tools/`, config).
  A new file that should stay private belongs in `.assetsignore`.
- Live at `https://sidesideangle.dev`. The `workers.dev` address and preview URLs are switched off.
  `www.sidesideangle.dev` redirects (301, path and query kept) to the bare domain: a proxied `www` DNS record
  (A, `192.0.2.1`, a placeholder) plus a Cloudflare redirect rule. Do not delete either.
  Plain `http://` is not redirected by Cloudflare (browsers upgrade `.dev` themselves); optional: SSL/TLS → Edge Certificates → Always Use HTTPS.
- Link-preview tags, canonical address, `robots.txt` and `sitemap.xml` are in. Cloudflare adds its own
  AI "content signals" comments above `robots.txt`; that is expected.
- Work locally first (`python -m http.server 8000`), then push. Anything on `main` is live.
- Lighthouse on the live site (2026-12-17, mobile): Performance 90, Accessibility 100, Best Practices 100, SEO 100.
- Cloudflare account has two-factor sign-in on. Domain auto-renew is on (checked 2026-12-17).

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

- **Projects:** swap the GitHub cards for real screenshots or result charts.
- **Words you can touch (About).** Certain words in the text react to the cursor: showing an image,
  or a small animation behind the word that reflects its context or meaning. First pictures in mind: me
  with my high school principal (astronomy class) and my Apex Legends account showing Masters rank.
  Needs a tap version for phones, and permission from the people in the pictures.
- **Writing** and **Photography** plates. They were taken out as placeholders; their old markup is in
  `personal_website_before_cleanup.zip` (next to this folder). Doorway positions used before:
  Writing at 74% / 28% (phone 73% / 27%), Photography at 61% / 72% (phone 27% / 77%). Writing is meant to be
  Markdown turned into pages by a static generator, one page per piece.
- Fewer random background dots, so that "every star is real" can be said without a caveat.
- Plate addresses use `#about`-style routes. Clean paths (`/about`) would need the host to serve the home page
  for them, which conflicts with the real 404 page, or one real file per plate. Left as is on purpose.

## Habits

- Commit after each change with a plain message. Check `git status` for anything private before committing.
- `tools/render-images.js` re-makes `preview.jpg` and `apple-touch-icon.png` after a name or look change.
- After changing a name or look, remake `preview.jpg`, push, then re-test the link preview (use `?v=N` to skip caches).
