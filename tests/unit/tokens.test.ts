import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { tokensCss } from '../../scripts/build-tokens.mjs';
import { getMessages, locales } from '../../src/i18n';

const t = JSON.parse(
  readFileSync(
    new URL('../../../manuscript/figures/figstyle_tokens.json', import.meta.url),
    'utf8',
  ),
);

describe('tokens', () => {
  it('generan los colores de tarea exactos', () => {
    const css = tokensCss(t);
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
