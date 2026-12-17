# Syed Azmat · personal website

My personal site, set on a chart of the northern sky: a planisphere of about 960 real stars and 36
constellations, turned to match tonight's sky. Four doorway stars open About, Experience, Projects and
Curiosities as framed plates over the chart.

Plain HTML, CSS and JavaScript. No build step, no dependencies, no third-party requests from the page
(the fonts are bundled too). Live at https://sidesideangle.dev.

## Run it

Open `index.html` in a browser. To test on a phone on the same Wi-Fi, or to see `404.html` at its address
(`/404.html`), serve the folder instead:

```
python -m http.server 8000
```

then open `http://localhost:8000`.

## What is where

| File | What it does |
| --- | --- |
| `index.html` | The page, all of its plates, and the small background sky |
| `404.html` | Page the host shows for an address that does not exist (its files are named from the site root, so it only works when served, not opened from disk) |
| `atlas.js` | Draws the star chart, constellations, names, and the "Chart only" view |
| `stars.js` | Star and constellation data (generated, see below) |
| `plates.js` | Opens each section as a plate with its own address (`#about`), page-turning links, scroll position |
| `pdf-reader.js` | Quick look at the résumé and the project report (any link with `data-pdf="Name"`) |
| `peek.js` | Words that show a captioned picture on hover or tap (`<button class="peek">`) |
| `shared.css`, `plates.css` | Styling |
| `robots.txt`, `sitemap.xml` | Tell search engines the site is open to them and where the one page is |
| `wrangler.jsonc`, `.assetsignore` | Hosting setup: serve this folder, show `404.html` for unknown addresses, and keep repo-only files (README, notes, `tools/`) off the public site |
| `fonts/` | Newsreader and Inter, self-hosted (`fonts.css`, licence in `LICENSE.txt`) |
| `images/` | Project cards, hover pictures (`peek-*`) and small icons (`icon-*`), all local |
| `SyedAzmat_Resume.pdf`, `Low-Dose-Angiography-Denoising-Report.pdf` | The documents the site links to |
| `favicon.svg`, `apple-touch-icon.png`, `preview.jpg` | Tab icon, phone home-screen icon, link-preview picture |
| `tools/` | Scripts that generate `stars.js`, `preview.jpg` and the home-screen icon |
| `NOTES.md` | To-do list and ideas |

## Hosting

Hosted on Cloudflare (Workers, static assets) from this GitHub repo. Every push to `main` deploys in about a
minute, so check changes locally first. A new file that should not be public (notes, scripts) needs a line in
`.assetsignore`. The link-preview tags in `index.html` use the full `https://sidesideangle.dev/` address
because the crawlers behind LinkedIn, Slack and Discord need it; change them if the domain ever changes.

## Regenerating the data and images

- Stars: download `stars.6.json`, `constellations.json` and `constellations.lines.json` from d3-celestial
  into a folder, then `node tools/build-stars.js <that folder> stars.js`.
- Link preview and home-screen icon: `node tools/render-images.js` (needs Microsoft Edge or Chrome).
- Pictures in `images/`: resized copies (hover pictures about 560-640 px wide, icons 64 px) of the originals.

## Credits

Star and constellation data: [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn
(BSD 3-Clause; the notice is kept at the top of `stars.js`), whose star positions come from the Extended
Hipparcos Compilation (Anderson and Francis, 2012). Type: [Newsreader](https://github.com/productiontype/Newsreader)
and [Inter](https://github.com/rsms/inter), under the SIL Open Font License (see `fonts/LICENSE.txt`).
Game, company and school logos used as small icons, and the GitHub repository cards, belong to their owners.
