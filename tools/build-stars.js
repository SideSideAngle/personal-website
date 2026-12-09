// Rebuilds stars.js from the d3-celestial data (https://github.com/ofrohn/d3-celestial).
// Download data/stars.6.json, data/constellations.json and data/constellations.lines.json into one folder, then:
//   node tools/build-stars.js <that folder> stars.js
const fs = require('fs');
const [dir, out] = process.argv.slice(2);
const read = f => JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8')).features;

const EDGE_DEC = -15;       // the rim of the chart
const POLE_CLEAR = 75;      // figures reaching nearer the pole than this would sit on the name
const FAINTEST = 5.0;       // magnitude limit for stars that belong to no figure

const stars = read('stars.6.json').map(f => ({
  lon: f.geometry.coordinates[0], dec: f.geometry.coordinates[1],
  mag: Number(f.properties.mag), bv: Number(f.properties.bv) || 0,
}));
const names = Object.fromEntries(read('constellations.json').map(f => [f.id, String(f.properties.name)]));

const rows = [], index = new Map();
function add(s) {
  if (!index.has(s)) {
    index.set(s, rows.length);
    const ra = ((s.lon + 360) % 360) / 15;
    rows.push([+ra.toFixed(3), +s.dec.toFixed(2), +s.mag.toFixed(2), +s.bv.toFixed(2)]);
  }
  return index.get(s);
}

function nearest(lon, dec) {
  let best = null, d = Infinity;
  for (const s of stars) {
    const dl = ((s.lon - lon + 540) % 360 - 180) * Math.cos(dec * Math.PI / 180);
    const q = Math.hypot(dl, s.dec - dec);
    if (q < d) { d = q; best = s; }
  }
  return d < .2 ? best : null;
}

const figures = [];
let unmatched = 0;
for (const f of read('constellations.lines.json')) {
  const decs = f.geometry.coordinates.flat().map(p => p[1]);
  if (Math.min(...decs) < EDGE_DEC || Math.max(...decs) > POLE_CLEAR) continue;
  const lines = [];
  for (const path of f.geometry.coordinates) {
    const ids = path.map(([lon, dec]) => {
      let s = nearest(lon, dec);
      if (!s) { unmatched++; s = { lon, dec, mag: 4.5, bv: 0 }; }
      return add(s);
    });
    for (let i = 1; i < ids.length; i++) lines.push([ids[i - 1], ids[i]]);
  }
  figures.push([names[f.id].replace(/ (Caput|Cauda)$/, ''), lines]);   // Serpens is listed in two halves
}

for (const s of stars) if (s.mag <= FAINTEST && s.dec >= EDGE_DEC) add(s);

const text = `/* Generated star data for the atlas. Positions are J2000.
   Stars: [right ascension (hours), declination (degrees), magnitude, colour index B-V]
   Figures: [name, [[star, star], ...]]

   Source: d3-celestial (https://github.com/ofrohn/d3-celestial)
   Copyright (c) 2015, Olaf Frohn. All rights reserved.
   Redistribution and use in source and binary forms, with or without modification, are permitted
   provided that the following conditions are met:
   1. Redistributions of source code must retain the above copyright notice, this list of conditions
      and the following disclaimer.
   2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions
      and the following disclaimer in the documentation and/or other materials provided with the distribution.
   3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse
      or promote products derived from this software without specific prior written permission.
   THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED
   WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A
   PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
   ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
   LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
   TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF
   ADVISED OF THE POSSIBILITY OF SUCH DAMAGE. */
window.STAR_DATA = {
  stars: ${JSON.stringify(rows)},
  figures: ${JSON.stringify(figures)}
};
`;
fs.writeFileSync(out, text);
console.log({ stars: rows.length, figures: figures.length, unmatched, kB: Math.round(text.length / 1024) });
console.log(figures.map(f => f[0]).join(', '));
