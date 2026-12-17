// Puts the web files in www/ and adds the Gemini key from the GitHub secret.
import fs from 'node:fs';
const need = ['index.html', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png'];
const missing = need.filter((f) => !fs.existsSync(f));
if (missing.length) {
  console.log('::error::These files are missing from the repository: ' + missing.join(', ') + '. Upload them to the main page of the repository.');
  process.exit(1);
}
const summary = (t) => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); };
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www/icons', { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(f, 'www/' + f);
for (const f of ['icon-192.png', 'icon-512.png']) fs.copyFileSync(f, 'www/icons/' + f);

// clean the secret: spaces, quotes, or a pasted "GEMINI_API_KEY=" in front are removed
let raw = (process.env.GEMINI_API_KEY || '').trim();
raw = raw.replace(/^GEMINI_API_KEY\s*=\s*/i, '').replace(/^["'`]+|["'`]+$/g, '').replace(/\s+/g, '');
const key = raw.replace(/[^A-Za-z0-9_.\-]/g, '');
const model = (process.env.GEMINI_MODEL || '').trim().replace(/[^A-Za-z0-9_.\-]/g, '');

let html = fs.readFileSync('www/index.html', 'utf8');
summary('### Gemini key check');
if (!key) {
  console.log('::warning::GEMINI_API_KEY secret is empty or missing. The app will build but the AI will not answer.');
  summary('The GEMINI_API_KEY secret is empty or missing.');
} else {
  html = html.split('__GEMINI_API_KEY__').join(key);
  const looks = key.startsWith('AIza') ? 'starts with AIza (Gemini Developer API key)' : key.startsWith('AQ.') ? 'starts with AQ. (Vertex AI / Gemini express key)' : 'does NOT start with AIza or AQ. (check that it is a Gemini key)';
  const line = 'Gemini key found: ' + key.length + ' characters, ' + looks + (raw !== key ? ' (some unusual characters were removed)' : '');
  console.log(line);
  summary(line);
  const tryJson = async (url, opts) => { try { const r = await fetch(url, opts); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, msg: ((j.error && j.error.message) || '').slice(0, 140) }; } catch (e) { return { ok: false, status: 0, msg: e.message }; } };
  const dev = await tryJson('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { headers: { 'x-goog-api-key': key } });
  let result;
  if (dev.ok) result = 'Google check: the key is ACCEPTED by the Gemini Developer API.';
  else if (dev.status === 0) result = '::warning::Could not reach Google to check the key: ' + dev.msg;
  else {
    const body = JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }] });
    let vx = { ok: false, status: 0, msg: '' };
    for (const m of ['gemini-2.5-flash', 'gemini-3-flash', 'gemini-2.0-flash']) {
      vx = await tryJson('https://aiplatform.googleapis.com/v1/publishers/google/models/' + m + ':generateContent?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      if (vx.ok || vx.status !== 404) break;
    }
    result = vx.ok ? 'Google check: the key is ACCEPTED through Vertex AI (Gemini express).' : '::error::Google check: the key was REJECTED. Developer API: HTTP ' + dev.status + ' ' + dev.msg + ' | Vertex AI: HTTP ' + vx.status + ' ' + vx.msg;
  }
  console.log(result);
  summary(result.replace('::error::', '').replace('::warning::', ''));
}
if (model) html = html.split('__GEMINI_MODEL__').join(model);
fs.writeFileSync('www/index.html', html);
console.log('Web files ready in www/ (Gemini key ' + (key ? 'added' : 'NOT added') + ')');
