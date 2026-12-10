import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { checkFigures } from '../../scripts/claims-lib.mjs';

// El registro de cifras vive fuera de este repositorio.
const ledger = new URL('../../../manuscript/claims.md', import.meta.url);
const claims = existsSync(ledger) ? readFileSync(ledger, 'utf8') : '';

describe.skipIf(!claims)('claims', () => {
  it('acepta una cifra que está en su fila (Q1)', () => {
    expect(checkFigures([{ claim: 'Q1', shown: '0.134' }], claims)).toEqual([]);
  });
  it('rechaza una cifra que no coincide', () => {
    expect(checkFigures([{ claim: 'Q1', shown: '9.999' }], claims)).toHaveLength(1);
  });
  it('rechaza un ID inexistente y los pendientes RS4 y RS24', () => {
    expect(checkFigures([{ claim: 'ZZ99', shown: '1' }], claims)).toHaveLength(1);
    expect(
      checkFigures(
        [
          { claim: 'RS4', shown: '28' },
          { claim: 'RS24', shown: '1' },
        ],
        claims,
      ),
    ).toHaveLength(2);
  });
});
