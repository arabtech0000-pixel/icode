// Copies public/ to www/ and puts the Gemini key from the GitHub secret into the app.
import fs from 'node:fs';
import path from 'node:path';
fs.rmSync('www', { recursive: true, force: true });
fs.cpSync('public', 'www', { recursive: true });
const key = (process.env.GEMINI_API_KEY || '').trim().replace(/[^A-Za-z0-9_\-]/g, '');
const model = (process.env.GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9_.\-]/g, '');
const file = path.join('www', 'index.html');
let html = fs.readFileSync(file, 'utf8');
if (!key) console.log('::warning::GEMINI_API_KEY secret is empty. The app will build but the AI will not answer.');
else html = html.split('__GEMINI_API_KEY__').join(key);
if (model) html = html.split('__GEMINI_MODEL__').join(model);
fs.writeFileSync(file, html);
console.log('Web files ready in www/ (Gemini key ' + (key ? 'added' : 'NOT added') + ')');
