// classify Corona/VRay materials (exported black) of the user's car pack by geometry
const CACHE = new Map();
export function fixCarMesh(THREE, mesh, paint) {
  const g = mesh.geometry; g.computeBoundingBox(); const bb = g.boundingBox, S = bb.getSize(new THREE.Vector3());
  const lenAxis = S.x > S.z ? 'x' : 'z', L = Math.max(S.x, S.z), H = S.y, Wd = Math.min(S.x, S.z);
  const pos = g.attributes.position, idx = g.index; const nM = [].concat(mesh.material).length;
  const st = Array.from({ length: nM }, () => ({ A: 0, y: 0, ny: 0, l: 0, w: 0 }));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const vi = (k) => idx ? idx.getX(k) : k;
  for (const gr of g.groups) { const s = st[gr.materialIndex]; if (!s) continue;
    for (let k = gr.start; k < gr.start + gr.count; k += 3) { a.fromBufferAttribute(pos, vi(k)); b.fromBufferAttribute(pos, vi(k + 1)); c.fromBufferAttribute(pos, vi(k + 2));
      e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const ar = n.length() / 2; if (!ar) continue; n.normalize();
      const cy = (a.y + b.y + c.y) / 3, cl = ((a[lenAxis] + b[lenAxis] + c[lenAxis]) / 3), cw = lenAxis === 'x' ? (a.z + b.z + c.z) / 3 : (a.x + b.x + c.x) / 3;
      s.A += ar; s.y += cy * ar; s.ny += Math.abs(n.y) * ar; s.l += cl * ar; s.w += Math.abs(cw - (lenAxis === 'x' ? (bb.min.z + bb.max.z) / 2 : (bb.min.x + bb.max.x) / 2)) * ar; } }
  const tot = st.reduce((q, s) => q + s.A, 0); let maxI = 0; st.forEach((s, i) => { if (s.A > st[maxI].A) maxI = i; });
  const lc = (bb.min[lenAxis] + bb.max[lenAxis]) / 2;
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ color: paint, metalness: .55, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0c1218, metalness: .2, roughness: .03, clearcoat: 1 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .9 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 1, roughness: .25 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .5, metalness: .3 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: .15 }),
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: .6, roughness: .1, metalness: .5 }),
    tail: new THREE.MeshStandardMaterial({ color: 0xb00000, emissive: 0x500000, roughness: .2 }),
    inner: new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: .8 }) };
  if (globalThis.DBG) st.forEach((s, i) => s.A && console.log('S', mesh.name, i, (s.A/tot).toFixed(3), ((s.y/s.A-bb.min.y)/H).toFixed(2), (s.ny/s.A).toFixed(2), ((s.l/s.A-lc)/(L/2)).toFixed(2), ((s.w/s.A)/(Wd/2)).toFixed(2)));
  const info = st.map((s, i) => s.A ? { i, A: s.A / tot, h: (s.y / s.A - bb.min.y) / H, ny: s.ny / s.A, l: (s.l / s.A - lc) / (L / 2), w: (s.w / s.A) / (Wd / 2) } : null);
  const wheels = info.filter(q => q && q.h < .3 && q.w > .68).sort((p, q) => q.A - p.A);
  const mats = info.map((q, i) => {
    if (!q) return M.trim;
    if (i === maxI) return M.paint;
    const wr = wheels.indexOf(q); const sw = Math.abs(L - 4402) < 30; if (wr >= 0) return wr === 0 ? (sw ? M.rim : M.tire) : wr === 1 ? (sw ? M.tire : M.rim) : (q.A > .01 ? M.tire : M.rim);
    if (q.h < .3) return M.trim;
    if (q.A > .03 && q.h > .68 && q.h < .9) return M.glass;
    if (q.h >= .88 && q.ny > .75) return M.paint;
    if (Math.abs(q.l) > .8 && q.h > .3 && q.h < .72 && q.A < .02) return q.l > 0 ? M.head : M.tail;
    if (q.w < .4 && q.A > .01) return M.inner;
    if (q.A > .025) return M.paint;
    return q.A < .002 ? M.chrome : M.trim;
  });
  mesh.material = mats; mesh.castShadow = mesh.receiveShadow = true;
  return { lenAxis, L, H };
}
