// Цветы из отдельных лепестков. Каждый вид лепестка рисуется одним набором, поэтому тысячи лепестков не тормозят.
const GARDEN = {
  rassvet: { kinds: ['peony', 'rose', 'hydrangea', 'orchid'], colors: ['#f4a9b8', '#fbe3e1', '#d9476c', '#f7c9cf', '#b81f45'] },
  polnoch: { kinds: ['lily', 'rose', 'orchid', 'hydrangea'], colors: ['#ffffff', '#c3cffb', '#8fa4ef', '#f2ecff', '#6d6fd0'] },
  cherny: { kinds: ['redlily', 'whitelily'], colors: ['#d4202f', '#ffffff', '#7a0916', '#ece8e5', '#5d0711'] },
  kabinet: { kinds: ['rose', 'peony', 'tulip'], colors: ['#a80f1e', '#7d0a18', '#d8362f', '#f0d2a8', '#c2571f'] },
  sad: { kinds: ['lily', 'peony', 'tulip', 'gerbera', 'hydrangea', 'rose'], colors: ['#ff7f5c', '#fff3dc', '#ffbe3b', '#f0506f', '#f7a8c0'] },
  led: { kinds: ['rose', 'orchid', 'hydrangea', 'lily'], colors: ['#ffffff', '#c5ebf8', '#ffd0df', '#8fd0ea', '#f4fbff'] },
};
function makeGarden(T, { r, low, wind, set }) {
  // Лепесток: растёт вверх по y, выгнут чашей, край отогнут и чуть волнистый
  function petal(width, belly, cup, curl, wave, nx = 6, ny = 8) {
    const P = [], C = [], I = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const v = j / ny, u = i / nx * 2 - 1, w = width * Math.pow(Math.sin(Math.PI * Math.min(.97, .06 + v * belly)), .75), x = u * w * .5;
      const edge = Math.abs(u) ** 3 * v, y = v - edge * .12 + Math.sin(u * 7) * wave * v * v * .5;
      P.push(x, y, -cup * x * x * 3 + curl * v * v * v + Math.sin(u * 9 + v * 3) * wave * v * v);
      const c = .5 + .5 * Math.pow(v, .7) - (1 - Math.abs(u)) * .05 * (1 - v), vein = 1 - .045 * (i % 2); C.push(Math.min(1, c * vein + .04), c * vein, c * vein);
      if (i < nx && j < ny) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const q = low ? 4 : 6;
  // Лепесток садовой лилии: широкий, острый, с загнутым назад кончиком; рисунок лежит в текстуре
  function star(W, bend) {
    const nx = low ? 4 : 8, ny = low ? 8 : 14, P = [], C = [], UV = [], I = []; let y = 0, z = 0;
    for (let j = 0; j <= ny; j++) { const v = j / ny, a = bend * v ** 1.6; if (j) { y += Math.cos(a) / ny; z += Math.sin(a) / ny; }
      const w = W * (Math.sin(Math.PI * Math.min(1, v ** .82)) ** .85 + .16 * (1 - v)) + .004;
      for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, lift = .26 * u * u * w + .03 * Math.exp(-u * u * 30) * (1 - v) + Math.sin(v * 13 + u * 2) * .022 * Math.abs(u) ** 2;
        P.push(u * w * .5, y + lift * Math.sin(a), z - lift * Math.cos(a)); C.push(1, 1, 1); UV.push(i / nx, v); if (i < nx && j < ny) { const k = j * (nx + 1) + i, b = k + nx + 1; I.push(k, k + 1, b, b, k + 1, b + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function starSkin(red) {
    const c = document.createElement('canvas'), W = c.width = 256, H = c.height = 512, x = c.getContext('2d'); let g = x.createLinearGradient(0, H, 0, 0);
    (red ? [[0, '#120104'], [.22, '#3a030a'], [.5, '#6d040e'], [.85, '#8f0914'], [1, '#5c040c']] : [[0, '#c3cc9c'], [.14, '#e6e6d2'], [.4, '#f7f4ee'], [1, '#fffdf8']]).forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createLinearGradient(0, 0, W, 0); const d = red ? '30,0,6' : '150,146,138'; g.addColorStop(0, `rgba(${d},0)`); g.addColorStop(.42, `rgba(${d},${red ? .3 : .1})`); g.addColorStop(.5, `rgba(${d},${red ? .75 : .42})`); g.addColorStop(.58, `rgba(${d},${red ? .3 : .1})`); g.addColorStop(1, `rgba(${d},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const u = (i + r()) / 46 * 2 - 1; x.strokeStyle = r() < .5 ? `rgba(${d},${red ? .34 : .16})` : `rgba(255,${red ? '70,70,.13' : '255,255,.5'})`; x.lineWidth = .8 + r() * 1.8; x.beginPath(); x.moveTo(W / 2 + u * W * .32, H); x.quadraticCurveTo(W / 2 + u * W * .56, H * .5, W / 2 + u * W * .4, 0); x.stroke(); }
    for (let i = 0; i < (red ? 34 : 60); i++) { const v = .1 + r() * .44, u = (r() * 2 - 1) * (.3 + v * .55); x.fillStyle = red ? 'rgba(14,0,3,.8)' : `rgba(62,14,24,${.65 + r() * .35})`; x.beginPath(); x.ellipse(W / 2 + u * W * .5, H * (1 - v), 2.2 + r() * 2.6, 3.4 + r() * 4, 0, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const cross = () => { const g = petal(.95, .8, .3, .12, 0, 2, 3), P = [], N = [], C = [], I = []; for (let k = 0; k < 4; k++) { const h = g.clone().rotateX(1.25).rotateY(k * Math.PI / 2), o = P.length / 3; P.push(...h.attributes.position.array); N.push(...h.attributes.normal.array); C.push(...h.attributes.color.array.map(x => .35 + x * .65)); I.push(...[...h.index.array].map(x => x + o)); } const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); m.setAttribute('color', new T.Float32BufferAttribute(C, 3)); m.setIndex(I); return m; };
  const S = { // наборы
    round: [petal(1.05, .72, .75, .16, .035, q, q), []], ruffle: [petal(.9, .7, .6, .05, .075, q + 2, q), []], long: [petal(.42, .93, 1, .42, .02, 4, q + 2), []],
    cup: [petal(.72, .84, 1.5, -.1, .01, q, q), []], thin: [petal(.2, .86, 1.2, .06, 0, 2, 5), []], floret: [cross(), []],
    starR: [star(.5, 1.75), []], starW: [star(.56, 1.5), []],
    leaf: [petal(.46, .96, .9, .22, .015, 4, 7), []], stem: [new T.CylinderGeometry(.5, .6, 1, 6), []], seed: [new T.SphereGeometry(1, 8, 6), []],
  };
  const mats = {}, M = new T.Matrix4(), head = new T.Matrix4(), one = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v3 = new T.Vector3(), c0 = new T.Color();
  function aim(p, dir, s) { Q.setFromUnitVectors(up, v1.copy(dir).normalize()); head.compose(p, Q, v3.set(s, s, s)); head.multiply(one.makeRotationY(r() * 6.28)); }
  function put(kind, az, tilt, rad, h, len, col, shade = 1, wide = 1) { // лепесток вокруг оси цветка
    M.copy(head).multiply(one.makeRotationY(az)).multiply(one.makeTranslation(0, h, rad)).multiply(one.makeRotationX(tilt)).multiply(one.makeScale(len * wide, len, len));
    c0.set(col).multiplyScalar(shade * (.93 + r() * .12)); S[kind][1].push([M.clone(), c0.clone()]);
  }
  const GA = 2.39996;
  const bloomer = {
    rose(c) { const n = low ? 16 : 30; for (let i = 0; i < n; i++) { const t = i / (n - 1); put('round', i * GA, .02 + 1.12 * t ** 1.5, .03 + .16 * t, .16 * (1 - t), .5 + .5 * t, c, .68 + .34 * t); } sepals(); },
    peony(c) { const n = low ? 24 : 46; for (let i = 0; i < n; i++) { const t = i / (n - 1); put('ruffle', i * GA + r() * .3, .1 + 1.2 * t ** 1.25 + (r() - .5) * .25, .04 + .2 * t, .2 * (1 - t), .5 + .46 * t, c, .74 + .3 * t); } sepals(); },
    tulip(c) { for (let i = 0; i < 6; i++) put('cup', i * 1.0472, i % 2 ? .14 : .24, i % 2 ? .13 : .17, 0, 1.15, c, i % 2 ? .82 : 1); },
    lily(c) { for (let i = 0; i < 6; i++) put('long', i * 1.0472, i % 2 ? .8 : .92, .05, .02, 1.25, c, 1, i % 2 ? 1.25 : .95); for (let i = 0; i < 6; i++) { put('thin', i * 1.0472 + .5, .32, .02, .1, .8, '#dff0b8', 1, .16); M.copy(head).multiply(one.makeRotationY(i * 1.0472 + .5)).multiply(one.makeTranslation(0, .86, .28)).multiply(one.makeScale(.035, .03, .08)); S.seed[1].push([M.clone(), new T.Color('#a8501c')]); } },
    redlily() { garden6('starR', '#ffffff', '#5a0610', '#1b0506', '#7a0a18'); },
    whitelily() { garden6('starW', '#ffffff', '#e6ebc9', '#34120f', '#cfd8a4'); },
    gerbera(c) { const n = low ? 15 : 24; for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) put('thin', (i + l * .5) * 6.2832 / n, 1.42 - l * .22, .16, .02 + l * .03, 1 - l * .2, c, 1 - l * .1, 1.15); for (let i = 0; i < 26; i++) { const a = i * GA, d = Math.sqrt(i / 26) * .22; M.copy(head).multiply(one.makeTranslation(Math.cos(a) * d, .1 - d * .15, Math.sin(a) * d)).multiply(one.makeScale(.035, .05, .035)); S.seed[1].push([M.clone(), new T.Color(i < 9 ? '#5b3015' : '#e2a52c')]); } },
    orchid(c) { for (let i = 0; i < 3; i++) put('long', i * 2.0944, 1.3, .03, 0, .9, c, .96, 1.5); for (const a of [1.0472, -1.0472]) put('round', a + Math.PI, 1.35, .03, .04, 1, c, 1.02, 1); put('cup', Math.PI, .7, .04, .05, .42, '#c23a76', 1, .9); M.copy(head).multiply(one.makeTranslation(0, .1, 0)).multiply(one.makeScale(.07, .09, .07)); S.seed[1].push([M.clone(), new T.Color('#f4d25a')]); },
    hydrangea(c) { const n = low ? 40 : 78; const keep = head.clone(); for (let i = 0; i < n; i++) { const y = 1 - i / n * 1.55, d = Math.sqrt(Math.max(0, 1 - y * y)), a = i * GA; Q.setFromUnitVectors(up, v1.set(Math.cos(a) * d, y, Math.sin(a) * d)); M.compose(v3.set(Math.cos(a) * d * .85, y * .85, Math.sin(a) * d * .85), Q, new T.Vector3(.34, .34, .34)); M.premultiply(keep); c0.set(c).offsetHSL((r() - .5) * .05, 0, (r() - .5) * .08); S.floret[1].push([M.clone(), c0.clone()]); } },
  };
  function garden6(k, c, thread, anther, pistil) { // три широких лепестка внутри, три узких снаружи, шесть тычинок и пестик
    for (let i = 0; i < 6; i++) put(k, i * 1.0472 + (r() - .5) * .14, (i % 2 ? .36 : .52) + (r() - .5) * .16, .04, i % 2 ? .03 : 0, 1.32 + r() * .1, c, 1, i % 2 ? 1.12 : .82);
    for (let i = 0; i < 6; i++) { const a = i * 1.0472 + .5 + (r() - .5) * .2, t = .3 + r() * .14, l = .8 + r() * .1; put('thin', a, t, .02, .06, l, thread, 1, .17); M.copy(head).multiply(one.makeRotationY(a)).multiply(one.makeTranslation(0, .06 + l * Math.cos(t), .02 + l * Math.sin(t))).multiply(one.makeRotationX(t + .25)).multiply(one.makeScale(.032, .034, .1)); S.seed[1].push([M.clone(), new T.Color(anther)]); }
    put('thin', 0, .1, 0, .05, 1.02, pistil, 1, .22); M.copy(head).multiply(one.makeTranslation(0, 1.06, .1)).multiply(one.makeScale(.05, .035, .05)); S.seed[1].push([M.clone(), new T.Color(pistil)]);
  }
  function sepals() { for (let i = 0; i < 5; i++) put('leaf', i * 1.2566, 1.75, .06, -.06, .5, '#4f7a4a'); }
  // Каждый цветок помнит свои лепестки, чтобы его можно было вынуть из букета
  const blooms = [], lists = Object.entries(S), mark = () => lists.map(([, q]) => q[1].length), none = new T.Matrix4().makeScale(0, 0, 0);
  const api = {
    blooms,
    bloom(kind, p, dir, s, c, from = mark()) { aim(p, dir, s); bloomer[kind](c); blooms.push({ kind, c, s, p: p.clone(), q: new T.Quaternion().setFromUnitVectors(up, dir.clone().normalize()), from, to: mark(), taken: false }); },
    show(b, yes) { b.taken = !yes; lists.forEach(([, q], i) => { if (!q[2] || b.from[i] === b.to[i]) return; for (let k = b.from[i]; k < b.to[i]; k++) q[2].setMatrixAt(k, yes ? q[1][k][0] : none); q[2].instanceMatrix.needsUpdate = true; }); },
    single(kind, c) { // отдельный цветок со стеблем, головка в начале координат
      const keep = lists.map(([, q]) => q[1]); lists.forEach(([, q]) => q[1] = []); const o = new T.Vector3();
      aim(o, up, 1); bloomer[kind](c); api.stem(new T.Vector3(.12, -3.6, 0), o, .085); for (let i = 0; i < 2; i++) api.leaf(new T.Vector3(.05, -1.3 - i * .7, 0), new T.Vector3(i ? -1 : 1, .8, .3), .95);
      const g = new T.Group(); lists.forEach(([k, q], i) => { const l = q[1]; q[1] = keep[i]; if (!l.length) return; const m = new T.InstancedMesh(q[0], mats[k] || mats.petal, l.length); l.forEach(([x, y], j) => { m.setMatrixAt(j, x); m.setColorAt(j, y); }); m.frustumCulled = false; g.add(m); }); return g;
    },
    leaf(p, dir, s, c = '#4c7f4b') { aim(p, dir, s); M.copy(head); c0.set(c).multiplyScalar(.8 + r() * .4); S.leaf[1].push([M.clone(), c0.clone()]); },
    stem(a, b, w = .012) { const d = b.clone().sub(a), l = d.length(); Q.setFromUnitVectors(up, d.divideScalar(l)); M.compose(a.clone().add(b).multiplyScalar(.5), Q, v3.set(w, l, w)); S.stem[1].push([M.clone(), new T.Color('#5c8450')]); },
    // Букет в точке m (мировая матрица), радиус R, n цветков
    bunch(at, R, n, size, k0 = 0, mix = true, pool = null) {
      const base = at.clone(); for (let i = 0; i < n; i++) {
        const t = Math.sqrt((i + .4) / n), a = i * GA + k0, d = new T.Vector3(Math.cos(a) * t, 1.05 - t * .85, Math.sin(a) * t).normalize(), p = base.clone().addScaledVector(d, R * (.92 + r() * .16)); p.y += R * .25; if (pool) d.addScaledVector(v3.set(-at.x, .15, -at.z).normalize(), .75).normalize(); // лилии смотрят в зал
        const own = pool && pool[i % pool.length], kind = own ? own[0] : set.kinds[(mix ? i + k0 : k0) % set.kinds.length], s = size * (kind === 'hydrangea' ? .95 : kind === 'orchid' ? .72 : kind === 'tulip' ? .8 : 1) * (.85 + r() * .3);
        const from = mark(); api.stem(base, p, .011 + size * .03); api.bloom(kind, p, d, s, own ? '#ffffff' : set.colors[(i * 2 + k0 + (i >> 2)) % set.colors.length], from);
      }
      for (let i = 0; i < n * 1.6; i++) { const a = r() * 6.28, d = new T.Vector3(Math.cos(a), .05 + r() * .7, Math.sin(a)).normalize(); api.leaf(base.clone().addScaledVector(d, R * (.25 + r() * .3)), d, R * (.6 + r() * .35), ['#3f7044', '#5b8b52', '#48794f'][i % 3]); }
    },
    flush(scene) {
      const sway = m => { m.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        float wA = uWind * 1.1 + floor(mvPosition.x * 1.5) * 1.7 + floor(mvPosition.z * 1.5) * 2.3;
        mvPosition.x += (sin(uWind * 1.1 + mvPosition.y * 2.0 + mvPosition.z * 1.3) + .4 * sin(uWind * 2.7 + mvPosition.x * 3.0)) * .009;
        mvPosition.z += cos(uWind * .9 + mvPosition.y * 2.2 + mvPosition.x * 1.3) * .008;
        mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`).replace(/float wA[^\n]*\n/, ''); }; return m; };
      const petalM = sway(new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .62, sheen: .5, sheenRoughness: .5, sheenColor: new T.Color('#fff'), envMapIntensity: 1.15 }));
      const greenM = sway(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .48 })), plainM = sway(new T.MeshStandardMaterial({ roughness: .6 }));
      const skin = red => sway(new T.MeshPhysicalMaterial({ map: starSkin(red), side: T.DoubleSide, roughness: red ? .42 : .55, sheen: red ? .25 : .4, sheenRoughness: .5, sheenColor: new T.Color(red ? '#ff5a5a' : '#fff'), envMapIntensity: 1.1 }));
      Object.assign(mats, { starR: skin(true), starW: skin(false), petal: petalM, leaf: greenM, stem: plainM, seed: plainM });
      let n = 0; for (const [k, [g, L]] of Object.entries(S)) { if (!L.length) continue; const o = new T.InstancedMesh(g, mats[k] || petalM, L.length); L.forEach(([m, c], i) => { o.setMatrixAt(i, m); o.setColorAt(i, c); }); o.castShadow = k !== 'seed'; o.receiveShadow = true; o.frustumCulled = false; scene.add(o); S[k][2] = o; n += L.length; }
      return n;
    },
  };
  return api;
}
