const fs = require('fs');
const path = require('path');

const root = __dirname;
const outDir = path.join(root, 'dist');

const jspdfSrc = path.join(root, 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js');
const jspdfDest = path.join(root, 'vendor', 'jspdf.umd.min.js');
if (fs.existsSync(jspdfSrc)) {
  fs.mkdirSync(path.dirname(jspdfDest), { recursive: true });
  fs.copyFileSync(jspdfSrc, jspdfDest);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of ['index.html', 'app.js', 'styles.css', 'favicon.svg']) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(outDir, file));
}

for (const dir of ['fonts', 'icons', 'vendor']) {
  const src = path.join(root, dir);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(outDir, dir), { recursive: true });
}

console.log('Static build output written to dist/');
