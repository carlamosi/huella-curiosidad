import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { tokensCss } from '../../scripts/build-tokens.mjs';
import { getMessages, locales } from '../../src/i18n';

// Sin la fuente (fuera del repo) se comprueba el CSS versionado.
const source = new URL('../../../manuscript/figures/figstyle_tokens.json', import.meta.url);

describe('tokens', () => {
  it('generan los colores de tarea exactos', () => {
    const css = existsSync(source)
      ? tokensCss(JSON.parse(readFileSync(source, 'utf8')))
      : readFileSync(new URL('../../src/styles/tokens.generated.css', import.meta.url), 'utf8');
    expect(css).toContain('--music: #4F74FF');
    expect(css).toContain('--trivia: #FF8F2E');
    expect(css).toContain('--shared: #1FC896');
  });
});

describe('i18n', () => {
  it('es y en tienen las mismas claves', () => {
    expect(Object.keys(locales.es).sort()).toEqual(Object.keys(locales.en).sort());
  });
  it('cae a es por defecto', () => expect(getMessages(undefined).lang).toBe('es'));
});
