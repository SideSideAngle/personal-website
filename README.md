# Syed Azmat · personal website

My personal site, set on a chart of the northern sky: a planisphere of about 960 real stars and 36
constellations, turned to match tonight's sky. Four doorway stars open About, Experience, Projects and
Curiosities as framed plates over the chart.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run it

Open `index.html` in a browser.

## What is where

| File | What it does |
| --- | --- |
| `index.html` | The page, its plates, and the small background sky |
| `atlas.js` | Draws the star chart, constellations, names, and the "Chart only" view |
| `stars.js` | Star and constellation data (generated, see below) |
| `plates.js` | Opens each section as a plate, with its own address (`#about`) |
| `pdf-reader.js` | Quick look at the résumé and the project report (any link with `data-pdf`) |
| `peek.js` | Words that show a captioned picture on hover (`<button class="peek">`) |
| `images/` | Project cards, hover pictures (`peek-*`) and small icons (`icon-*`), all local |
| `shared.css`, `plates.css` | Styling |
| `tools/` | Scripts that generate `stars.js`, `preview.jpg` and the home-screen icon |

## Regenerating the data and images

- Stars: download `stars.6.json`, `constellations.json` and `constellations.lines.json` from d3-celestial
  into a folder, then `node tools/build-stars.js <that folder> stars.js`.
- Link preview and home-screen icon: `node tools/render-images.js` (needs Microsoft Edge or Chrome).

## Credits

Star and constellation data: [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn
(BSD 3-Clause; the notice is kept at the top of `stars.js`), whose star positions come from the Extended
Hipparcos Compilation (Anderson and Francis, 2012). Type: Newsreader and Inter, from Google Fonts.
