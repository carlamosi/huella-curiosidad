"""Genera el cerebro 3D de la web: malla real y parcelas, sin ningun resultado de los pilotos.

Corteza:   SPM12 canonical/cortex_20484.surf.gii (cortex plantilla MNI, GPL).
Atlas:     SPM12 tpm/labels_Neuromorphometrics (el mismo que usa el analisis; CC BY-NC,
           credito: Neuromorphometrics, Inc. / OASIS).
Profundas: superficie de cada estructura del atlas (caras de voxel suavizadas con Taubin).
Grupos:    los patrones de codi_matlab/project_config.m (cfg.roiPatro y cfg.roiAtlExtra).
Cobertura: voxeles dentro de la mascara del GLM / voxeles del atlas, tal como figuran en el manuscrito
           (results.md, Tabla S2, y claims.md QB2). Se copian aqui; no se lee ningun dato de work*.

Salida:    public/brain/brain.bin, public/brain/brain-meta.json, src/data/brain-regions.json
Uso:       python scripts/make-brain.py   (desde web_divulgacion)
"""
import json, re, gzip
from pathlib import Path
import numpy as np
import nibabel as nib
from scipy import sparse
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent.parent
SPM = HERE.parent / 'work' / 'tools' / 'spm' / 'spm12-main'
SCALE = 100  # int16 en centesimas de mm
MAX_SNAP_MM = 4.0
# Estructuras profundas que se dibujan como malla propia.
DEEP_MESH = ('Accumbens', 'Amygdala', 'Caudate', 'Putamen', 'Hippocampus', 'Pallidum', 'Thalamus Proper',
             'Brain Stem', 'Cerebellum Exterior', 'Cerebellar Vermal')
# Etiquetas que no se dibujan: no son corteza ni estructuras que el estudio use. Ventral DC se omite a proposito:
# contiene la zona donde estarian el area tegmental ventral y la sustancia negra, que el manuscrito dice que no se pueden analizar.
SKIP = ('Ventricle', 'White Matter', 'Optic Chiasm', 'Vessel', 'CSF', 'Lat Vent', 'Ventral DC', 'Basal Forebrain')

# Grupos del analisis (patron sobre el nombre del atlas) y cobertura [dentro de la mascara, total] por piloto.
GROUPS = [
    dict(id='accumbens', pat='Accumbens', role='plan', es='Núcleo accumbens', en='Nucleus accumbens', cov={'00': [24, 46], '01': [1, 46]}),
    dict(id='caudate', pat='Caudate', role='plan', es='Caudado', en='Caudate', cov={'00': [325, 332], '01': [284, 332]}),
    dict(id='putamen', pat='Putamen', role='plan', es='Putamen', en='Putamen', cov={'00': [379, 414], '01': [338, 414]}),
    dict(id='hippocampus', pat='Hippocampus', role='plan', es='Hipocampo', en='Hippocampus', cov={'00': [301, 354], '01': [257, 354]}),
    dict(id='amygdala', pat='Amygdala', role='plan', es='Amígdala', en='Amygdala', cov={'00': [69, 93], '01': [15, 93]}),
    dict(id='ifg', pat='IFG', role='plan', es='Giro frontal inferior', en='Inferior frontal gyrus', cov={'00': [852, 867], '01': [853, 867]}),
    dict(id='acc', pat='ACgG', role='plan', es='Cíngulo anterior', en='Anterior cingulate', cov={'00': [437, 479], '01': [325, 479]}),
    dict(id='ains', pat='AIns', role='plan', es='Ínsula anterior', en='Anterior insula', cov={'00': [446, 446], '01': [437, 446]}),
    dict(id='auditory', pat='STG|TTG', role='aud', es='Corteza auditiva', en='Auditory cortex', cov=None),
    dict(id='visual', pat='Calc|OCP|Cun|LiG', role='vis', es='Corteza visual', en='Visual cortex', cov=None),
    dict(id='brainstem', pat='^Brain Stem', role='stem', es='Tronco encefálico', en='Brainstem', cov={'00': [264, 869], '01': [401, 869]}),
]

# --- atlas
xml = open(SPM / 'tpm' / 'labels_Neuromorphometrics.xml', encoding='latin-1').read()
idx = {n.strip(): int(i) for i, n in re.findall(r'<index>(\d+)</index><name>(.*?)</name>', xml)}
vol = nib.load(SPM / 'tpm' / 'labels_Neuromorphometrics.nii')
lab = np.asarray(vol.dataobj).astype(int)
aff = vol.affine
present = set(np.unique(lab[lab > 0]).tolist())


def is_deep(n): return any(k in n for k in DEEP_MESH)
def skipped(n): return any(k in n for k in SKIP)


names = sorted(n for n, i in idx.items() if i in present and not skipped(n))
assert len(names) < 255
rid = {idx[n]: k for k, n in enumerate(names)}
deep_flag = [is_deep(n) for n in names]
group_of = [next((gi for gi, g in enumerate(GROUPS) if re.search(g['pat'], n)), -1) for n in names]

# --- corteza
g = nib.load(SPM / 'canonical' / 'cortex_20484.surf.gii')
pos = next(a.data for a in g.darrays if a.data.dtype.kind == 'f').astype(np.float64)
fac = next(a.data for a in g.darrays if a.data.dtype.kind == 'i').astype(np.int64)
assert fac.max() == len(pos) - 1
nz = np.argwhere(lab > 0)
mm = nib.affines.apply_affine(aff, nz)
lv = lab[tuple(nz.T)]
dist, near = cKDTree(mm).query(pos)
vreg = np.full(len(pos), 255, np.uint8)
for k, v in enumerate(lv[near]):
    r = rid.get(int(v))
    if r is not None and not deep_flag[r] and dist[k] <= MAX_SNAP_MM:
        vreg[k] = r


# --- estructuras profundas: caras de voxel + suavizado de Taubin
def surface(mask):
    """Malla (vertices en indices de esquina, triangulos con orientacion hacia fuera) de una mascara binaria."""
    pad = np.pad(mask, 1)
    quads = []
    for ax in range(3):
        for sgn in (1, -1):
            nb = np.roll(pad, -sgn, axis=ax)
            f = np.argwhere(pad & ~nb)  # voxeles con vecino vacio en esa direccion
            f = f - 1
            if not len(f): continue
            u, v = (ax + 1) % 3, (ax + 2) % 3  # (u, v, ax) con orientacion directa
            base = f.astype(np.float64)
            base[:, ax] += 0.5 * sgn + 0.5  # plano de la cara (esquinas = indice + 0..1)
            c = []
            for du, dv in ((0, 0), (1, 0), (1, 1), (0, 1)):
                p = base.copy(); p[:, u] += du; p[:, v] += dv; c.append(p)
            q = np.stack(c, 1)  # n,4,3
            if sgn == -1:  # la normal saliente apunta a -ax
                q = q[:, ::-1]
            quads.append(q)
    q = np.concatenate(quads)
    allv = q.reshape(-1, 3)
    uniq, inv = np.unique(np.round(allv * 2).astype(np.int64), axis=0, return_inverse=True)
    verts = uniq / 2.0
    qi = inv.reshape(-1, 4)
    tri = np.concatenate([qi[:, [0, 1, 2]], qi[:, [0, 2, 3]]])
    return verts, tri


def taubin(verts, tri, it=14, lam=0.5, mu=-0.53):
    n = len(verts)
    e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    a = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr()
    a = ((a + a.T) > 0).astype(np.float64)
    w = sparse.diags(1 / np.maximum(a.sum(1).A1, 1)) @ a
    for _ in range(it):
        for f in (lam, mu):
            verts = verts + f * (w @ verts - verts)
    return verts


dpos, dfac, dreg = [], [], []
off = len(pos)
for n in names:
    if not is_deep(n): continue
    m = lab == idx[n]
    f = 2 if m.sum() > 2500 else 1  # estructuras grandes: voxel de 3 mm para aligerar la malla
    if f == 2:
        sh = [(-s) % 2 + s for s in m.shape]
        m = np.pad(m, [(0, d - s) for d, s in zip(sh, m.shape)]).reshape(sh[0] // 2, 2, sh[1] // 2, 2, sh[2] // 2, 2).mean((1, 3, 5)) >= 0.5
    v, t = surface(m)
    v = taubin(v, t)
    # esquina (i,j,k) del borde del voxel -> mm: el centro del voxel i esta en aff @ i, la esquina en i - 0.5
    mmv = nib.affines.apply_affine(aff, f * v - 0.5)  # esquinas -> indice de centro de voxel fino -> mm
    c = mmv.mean(0)
    nrm = np.cross(mmv[t[:, 1]] - mmv[t[:, 0]], mmv[t[:, 2]] - mmv[t[:, 0]])
    cen = mmv[t].mean(1) - c
    if (nrm * cen).sum() < 0:  # el afin puede invertir la orientacion
        t = t[:, ::-1]
    dpos.append(mmv); dfac.append(t + off); dreg.append(np.full(len(mmv), rid[idx[n]], np.uint8))
    off += len(mmv)
dpos = np.concatenate(dpos); dfac = np.concatenate(dfac); dreg = np.concatenate(dreg)
assert off < 65535, off

allpos = np.concatenate([pos, dpos]); allfac = np.concatenate([fac, dfac]); allreg = np.concatenate([vreg, dreg])
q = lambda a: np.round(a * SCALE).astype('<i2')
out = HERE / 'public' / 'brain'
out.mkdir(parents=True, exist_ok=True)
blob = q(allpos).tobytes() + allfac.astype('<u2').tobytes() + allreg.astype(np.uint8).tobytes()
(out / 'brain.bin').write_bytes(blob)
meta = {'nv': len(pos), 'nvAll': len(allpos), 'nf': len(fac), 'nfAll': len(allfac), 'scale': SCALE}
json.dump(meta, open(out / 'brain-meta.json', 'w'))

regions = [{'id': k, 'name': n, 'deep': deep_flag[k], 'g': group_of[k]} for k, n in enumerate(names)]
json.dump({'groups': GROUPS, 'regions': regions}, open(HERE / 'src' / 'data' / 'brain-regions.json', 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))

print('corteza', len(pos), 'vertices', len(fac), 'caras | profundas', len(dpos), 'vertices', len(dfac), 'caras')
print('bytes', len(blob), 'gzip', len(gzip.compress(blob)))
print('regiones', len(names), '| grupos con region:', {GROUPS[i]['id']: sum(1 for x in group_of if x == i) for i in range(len(GROUPS))})
print('vertices de corteza sin region:', int((vreg == 255).sum()))
print('z min/max de la malla profunda:', float(dpos[:, 2].min()), float(dpos[:, 2].max()), '| corteza', float(pos[:, 2].min()))
