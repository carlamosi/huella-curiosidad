// Valida que cada cifra mostrada coincida con su fila de manuscript/claims.md.
export const BLOCKED = ['RS4', 'RS24']; // cifras pendientes: no se muestran

export function parseClaims(text) {
  const rows = new Map();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([A-Za-z]+\d+[a-z]?)\s*\|(.*)\|\s*$/);
    if (m) rows.set(m[1], m[2]);
  }
  return rows;
}

/** @param {{claim:string, shown:string}[]} figures */
export function checkFigures(figures, claimsText) {
  const rows = parseClaims(claimsText);
  const errors = [];
  for (const { claim, shown } of figures) {
    if (BLOCKED.includes(claim)) errors.push(`${claim}: cifra pendiente, no se puede mostrar`);
    else if (!rows.has(claim)) errors.push(`${claim}: no existe en claims.md`);
    else if (!rows.get(claim).includes(shown))
      errors.push(`${claim}: "${shown}" no aparece en su fila`);
  }
  return errors;
}
