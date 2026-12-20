import { readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw Error('Expected nonempty text');
  return Bun.escapeHTML(value.trim());
}

// Only embed explicitly selected captures kept alongside the review manifest.
function image(root: string, value: unknown): string {
  if (!record(value) || typeof value.file !== 'string' || isAbsolute(value.file))
    throw Error('Expected an image with a relative file and alt text');
  const file = realpathSync(resolve(root, value.file));
  if (relative(root, file).startsWith('..') || !statSync(file).isFile())
    throw Error('Keep captures inside the review directory');
  const bytes = readFileSync(file);
  const mime = bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png'
    : bytes.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpeg'
    : bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP' ? 'webp'
    : null;
  if (!mime) throw Error('Use a PNG, JPEG or WebP capture');
  return `<img alt="${text(value.alt)}" src="data:image/${mime};base64,${bytes.toString('base64')}">`;
}

function section(root: string, item: unknown, index: number): string {
  if (!record(item)) throw Error('Expected a review section');
  const heading = text(item.heading);
  let visual = '';
  if ('before' in item || 'after' in item) {
    if ('image' in item) throw Error('Choose a single image or a comparison');
    visual = `<fieldset><legend>${heading}</legend>
      <label><input type="radio" name="view${index}"> Before</label>
      <label><input type="radio" name="view${index}" checked> After</label>
      ${image(root, item.before)}${image(root, item.after)}</fieldset>`;
  } else if ('image' in item) visual = image(root, item.image);
  return `<h2 id="section-${index}">${heading}</h2><p>${text(item.body)}</p>
    ${visual ? `<figure>${visual}<figcaption><b>${text(item.caption)}</b></figcaption></figure>` : ''}
    ${item.evidence ? `<details><summary>Evidence</summary><p>${text(item.evidence)}</p></details>` : ''}`;
}

function render(input: string, commit: string): string {
  const data: unknown = JSON.parse(readFileSync(input, 'utf8'));
  if (!record(data) || !Array.isArray(data.sections) || !data.sections.length)
    throw Error('Provide title, lead and a nonempty sections array');
  const root = dirname(realpathSync(input));
  const title = text(data.title);
  const template = readFileSync(join(import.meta.dir, '../assets/template.html'), 'utf8');
  const css = template.match(/<style>([\s\S]*?)<\/style>/)?.[1].replace(/@font-face\s*\{[^}]*\}/g, '');
  if (!css || /url\s*\(|@import/i.test(css)) throw Error('Expected standalone house CSS');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>${title}</title><style>${css}
main { max-width: 1080px; margin: auto; padding: clamp(14px, 4vw, 42px); overflow-wrap: anywhere }
fieldset { margin: 0; border: 0; padding: 0; min-width: 0 }
legend { position: absolute; clip-path: inset(50%) }
label, summary { cursor: pointer; color: var(--accent-ink); font-family: var(--font-display) }
label { display: inline-block; padding: 10px 14px 14px 0 }
input { accent-color: var(--accent) }
img { display: block; width: 100%; height: auto }
fieldset:has(label:first-of-type input:checked) img:last-of-type,
fieldset:has(label:last-of-type input:checked) img:first-of-type { display: none }
details { border-left: 2px solid var(--line-strong); padding-left: 14px }
details p { margin-bottom: 0 }
</style></head><body><main>
<p class="meta">Review · ${commit}</p><h1>${title}</h1><p class="lead">${text(data.lead)}</p>
${data.sections.map((item: unknown, i: number) => section(root, item, i)).join('\n')}
</main></body></html>`;
}

const [input, output, commit, extra] = process.argv.slice(2);
if (!input || !output?.endsWith('.html') || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(commit ?? '') || extra)
  throw Error('Usage: bun scripts/github.ts REVIEW.json NEW.html FULL_COMMIT_OID');
const html = render(input, commit);
writeFileSync(output, html, { flag: 'wx' });
console.log(`Wrote ${output} (${Buffer.byteLength(html)} bytes) for ${commit}`);
