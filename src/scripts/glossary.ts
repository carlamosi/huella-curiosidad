// Glosario progresivo: en cada apartado subraya la primera aparición de sus términos y muestra la definición al pasar o enfocar.
import g from '../data/glossary.json';

const lang = document.documentElement.lang.startsWith('en') ? 'en' : 'es';
const used = new Set<string>();

for (const [secId, key] of Object.entries(g.sections)) {
  const sec = document.getElementById(secId);
  if (!sec) continue;
  const skip = 'h1,h2,h3,button,a,svg,canvas,script,style,.gl,.brain__table,.ctx__close,.brain__dock';
  for (const t of g.terms.filter((x) => x.s === key && !used.has(x.id))) {
    const re = new RegExp(`(?<![\\p{L}])(${t[lang].m})(?![\\p{L}])`, 'iu');
    const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest(skip)) continue;
      const m = re.exec(n.nodeValue ?? '');
      if (!m) continue;
      const tail = (n as Text).splitText(m.index);
      tail.splitText(m[0].length);
      const s = document.createElement('span');
      s.className = 'gl';
      s.tabIndex = 0;
      s.dataset.def = t[lang].d;
      s.setAttribute('aria-label', `${m[0]}: ${t[lang].d}`);
      tail.replaceWith(s);
      s.append(tail);
      used.add(t.id);
      break;
    }
  }
}
