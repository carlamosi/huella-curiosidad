import { existsSync, readFileSync } from 'node:fs';
import { checkFigures } from './claims-lib.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const claims = new URL('../../manuscript/claims.md', import.meta.url);
if (!existsSync(claims)) {
  console.log('claims: omitido, manuscript/claims.md no está en este clon (se comprueba en local)');
  process.exit(0);
}
const figures = JSON.parse(read('../src/data/shown-figures.json'));
const errors = checkFigures(figures, read('../../manuscript/claims.md'));
if (errors.length) {
  console.error('claims: FALLO\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`claims: ${figures.length} cifras mostradas, todas coinciden con claims.md`);
