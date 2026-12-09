// Renders the link preview picture (preview.jpg) and the phone home-screen icon (apple-touch-icon.png).
// Needs Microsoft Edge (or Chrome: change the path below) and an internet connection for the fonts.
//   node tools/render-images.js
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const root = path.resolve(__dirname, '..');
const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'render-'));
const port = 9340;
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const proc = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let target;
    for (let i = 0; i < 60 && !target; i++) {
      await sleep(250);
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {}
    }
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);
    let id = 0; const waiting = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) waiting.get(m.id)(m.result); };
    const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const view = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    const save = async (file, params) => fs.writeFileSync(path.join(root, file), Buffer.from((await send('Page.captureScreenshot', params)).data, 'base64'));
    await send('Page.enable');

    // link preview, 1200 x 630
    await view(1200, 630);
    await send('Page.navigate', { url: 'file:///' + path.join(root, 'tools', 'preview.html').replace(/\\/g, '/') });
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      if ((await send('Runtime.evaluate', { expression: 'document.title', returnByValue: true })).result.value === 'ready') break;
    }
    await save('preview.jpg', { format: 'jpeg', quality: 90 });

    // home-screen icon, 180 x 180 (the phone rounds the corners itself)
    await view(180, 180);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#05060a"/><circle cx="32" cy="32" r="22" fill="#9fd0ff" opacity=".13"/><path d="M32 5C34 24 40 30 59 32C40 34 34 40 32 59C30 40 24 34 5 32C24 30 30 24 32 5Z" fill="#e8e6e1"/><circle cx="32" cy="32" r="4.5" fill="#9fd0ff"/></svg>';
    await send('Page.navigate', { url: 'data:text/html,<body style="margin:0">' + encodeURIComponent(`<img src="data:image/svg+xml,${encodeURIComponent(svg)}" width="180" height="180" style="display:block">`) });
    await sleep(600);
    await save('apple-touch-icon.png', { format: 'png' });
    ws.close();
  } finally { proc.kill(); }
  console.log('preview.jpg and apple-touch-icon.png written');
})();
