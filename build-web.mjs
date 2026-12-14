// Puts the web files in www/ and adds the Gemini key from the GitHub secret.
import fs from 'node:fs';
const need = ['index.html', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png'];
const missing = need.filter((f) => !fs.existsSync(f));
if (missing.length) {
  console.log('::error::These files are missing from the repository: ' + missing.join(', ') + '. Upload them to the main page of the repository.');
  process.exit(1);
}
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www/icons', { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(f, 'www/' + f);
for (const f of ['icon-192.png', 'icon-512.png']) fs.copyFileSync(f, 'www/icons/' + f);
const key = (process.env.GEMINI_API_KEY || '').trim().replace(/[^A-Za-z0-9_\-]/g, '');
const model = (process.env.GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9_.\-]/g, '');
let html = fs.readFileSync('www/index.html', 'utf8');
if (!key) console.log('::warning::GEMINI_API_KEY secret is empty. The app will build but the AI will not answer.');
else html = html.split('__GEMINI_API_KEY__').join(key);
if (model) html = html.split('__GEMINI_MODEL__').join(model);
fs.writeFileSync('www/index.html', html);
console.log('Web files ready in www/ (Gemini key ' + (key ? 'added' : 'NOT added') + ')');
