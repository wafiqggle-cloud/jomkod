// Writes the app icons from Cil's drawing in src2/app.js: src2/assets/icon.svg plus 180 (apple-touch), 192 and 512 PNGs.
// Run from the repo: NODE_PATH=$(npm root -g) node tools/icons.js
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const root = path.join(__dirname, '..'), out = path.join(root, 'src2', 'assets');
const cil = /const CIL = '<svg[^>]*>(.*)<\/svg>';/.exec(fs.readFileSync(path.join(root, 'src2', 'app.js'), 'utf8'))[1];
// head only, on leaf green, kept inside the middle of the square so round and rounded masks do not cut the ears
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><style>.c-bd,.c-sh{display:none}</style><rect width="120" height="120" fill="#58c41f"/><g transform="translate(60 63) scale(1.12) translate(-60 -50)">${cil}</g></svg>`;
fs.writeFileSync(path.join(out, 'icon.svg'), svg);
(async () => {
  const b = await chromium.launch();
  for (const n of [180, 192, 512]) {
    const p = await b.newPage({viewport: {width: n, height: n}});
    await p.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body>`);
    await p.screenshot({path: path.join(out, `icon-${n}.png`)});
    await p.close();
  }
  await b.close();
})();
