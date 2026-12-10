// Genera src/styles/tokens.generated.css desde la fuente de verdad de las figuras.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const src = fileURLToPath(new URL('../manuscript/figures/figstyle_tokens.json', root));
const out = fileURLToPath(new URL('src/styles/tokens.generated.css', root));
// Fuera del repo (clon, Vercel) se usa el CSS ya generado y versionado.
const t = existsSync(src) ? JSON.parse(readFileSync(src, 'utf8')) : null;

export function tokensCss(t) {
  const vars = {
    '--paper': t.paper,
    '--ink': t.ink,
    '--ink-2': t.ink2,
    '--hair': t.hair,
    '--null': t.null,
    '--music': t.task.music.fill,
    '--music-edge': t.task.music.edge,
    '--trivia': t.task.trivia.fill,
    '--trivia-edge': t.task.trivia.edge,
    '--shared': t.task.shared.fill,
    '--shared-edge': t.task.shared.edge,
    '--neg-1': t.neg_ramp[0],
    '--neg-2': t.neg_ramp[1],
    '--neg-3': t.neg_ramp[2],
    '--leading-headline': t.leading.headline,
    '--leading-note': t.leading.note,
    '--font-body': `"${t.font}", ${t.font_fallback.map((f) => (f.includes(' ') ? `"${f}"` : f)).join(', ')}, system-ui, sans-serif`,
  };
  for (const [k, v] of Object.entries(vars))
    if (v === undefined) throw new Error(`token missing: ${k}`);
  return `/* GENERADO por scripts/build-tokens.mjs desde manuscript/figures/figstyle_tokens.json. No editar. */\n:root {\n${Object.entries(
    vars,
  )
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}\n`;
}

if (t && process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(out, tokensCss(t));
  console.log('tokens ->', out);
}
