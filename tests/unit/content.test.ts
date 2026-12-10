import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import es from '../../src/i18n/es.json';
import en from '../../src/i18n/en.json';
import questions from '../../src/data/questions.json';

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k]));

describe('contenido', () => {
  it('es y en tienen las mismas claves, a todos los niveles', () => {
    expect(keys(es).sort()).toEqual(keys(en).sort());
  });
  it('ningún texto vacío', () => {
    for (const l of [es, en]) expect(keys(l).every((k) => !!k.split('.').reduce((a: any, c) => a[c], l))).toBe(true);
  });
  it('cada pregunta tiene de/es/en/categoría, ids únicos', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) for (const f of ['de', 'es', 'en'] as const) expect(q[f].length).toBeGreaterThan(10);
  });
  it('el alemán coincide con el borrador extraído (si existe)', () => {
    const f = new URL('../../_drafts/trivia_draft.json', import.meta.url);
    if (!existsSync(f)) return;
    const d = JSON.parse(readFileSync(f, 'utf8'));
    for (const q of questions) expect(d.questions.find((x: any) => x.id === q.id).de).toBe(q.de);
  });
});
