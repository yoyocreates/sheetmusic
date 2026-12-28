// Packs the app into one file, dist/sheet-music-app.html, that opens with a double-click.
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${fs.readFileSync('css/app.css', 'utf8')}</style>`)
  .replace(/<script src="(js\/[\w.]+)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(f, 'utf8')}</script>`);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/sheet-music-app.html', html);
