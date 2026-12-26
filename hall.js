// Трёхмерный зал: восьмигранная ротонда, шесть стеллажей и два окна
(async () => {
  if (!window.THREE) return fallback();
  const T = THREE, cv = $('hall'); let gl;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch { return fallback(); }
  function fallback() { $('lead').textContent = 'Трёхмерный зал не открылся на этом устройстве, но все книги ждут в каталоге.'; }
  let stop = null, turnNo = 0;
  rebuild = async () => {
    const no = ++turnNo;
    await Promise.race([document.fonts.load(`40px "${DS.font}"`, 'Библиотека'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    if (no !== turnNo) return; const keep = stop?.(); stop = build(keep);
  };
  // Лифт между этажами
  function lift() { $('lift').innerHTML = 'Этаж' + [0, 1, 2].map(i => `<button data-f="${i}" aria-pressed="${i === FLOOR}" aria-label="Этаж ${i + 1}">${i + 1}</button>`).join(''); }
  goFloor = async f => {
    if (f === FLOOR) return; const up = f > FLOOR; FLOOR = f; lift();
    cv.classList.add(up ? 'up' : 'down'); await new Promise(q => setTimeout(q, calm ? 1 : 360));
    await rebuild(); cv.style.transition = 'none'; cv.classList.remove('up', 'down'); cv.classList.add(up ? 'down' : 'up'); cv.offsetWidth; cv.style.transition = ''; cv.classList.remove('up', 'down');
    await new Promise(q => setTimeout(q, calm ? 1 : 360));
  };
  $('lift').onclick = async e => { const t = e.target.closest('[data-f]'); if (!t || R.b || R.busy) return; R.busy = true; try { await goFloor(+t.dataset.f); } finally { R.busy = false; } $('lift').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
  lift(); rebuild();
  function build(keep) {
  const D = DS, base = FLOOR * 6, off = new AbortController(), on = { signal: off.signal }; let dead = false;

  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .05, 100); scene.add(cam);
  const A = 5.2, SIDE = 2 * A * Math.tan(Math.PI / 8), HW = 1.35, SPR = 3.68, WALL = 6;
  const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
  const r = rng(7), tex = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w; k.height = h; draw(k.getContext('2d'), w, h); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const add = (p, g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; p.add(o); return o; };

  const grain = D.wood && tex(512, 512, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); for (let i = 0; i < 170; i++) { const x = r() * w, a = r() * 14; c.strokeStyle = `rgba(60,25,8,${.05 + r() * .16})`; c.lineWidth = .6 + r() * 2.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + a, w * .3, x - a, w * .7, x, w); c.stroke(); } });
  if (grain) grain.wrapS = grain.wrapT = T.RepeatWrapping;
  const white = mat(D.wall, { map: grain || null, flatShading: !!D.crystal }), trim = mat(D.trim, { roughness: D.crystal ? .15 : .5, map: grain || null, flatShading: !!D.crystal }), wine = mat(D.back), gold = mat(D.metal, { roughness: .35, metalness: .45 });

  // Свет
  scene.add(new T.HemisphereLight(...D.hemi));
  const sun = new T.DirectionalLight(...D.sun); sun.position.set(-3.6, 11, -15); sun.target.position.set(0, 0, 1.2); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 36 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  const lamp = new T.PointLight(...D.lamp, 14, 1.6); lamp.position.set(0, 3.6, 0); scene.add(lamp);

  // Небо
  scene.add(new T.Mesh(new T.SphereGeometry(45, 32, 24), new T.MeshBasicMaterial({ side: T.BackSide, map: tex(2048, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, h * .2, 0, h * .6); D.sky.forEach((q, i) => g.addColorStop([0, .45, .75, 1][i], q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (D.aurora) for (let i = 0; i < 420; i++) { const x = i / 420 * w, y = h * (.36 + Math.sin(i * .09) * .035 + Math.sin(i * .031) * .03), q = c.createLinearGradient(0, y - 130, 0, y); q.addColorStop(0, 'rgba(180,140,255,0)'); q.addColorStop(.6, 'rgba(120,235,215,.28)'); q.addColorStop(1, 'rgba(160,255,225,0)'); c.fillStyle = q; c.fillRect(x, y - 130, 7, 130); }
    const cloudN = D.clouds ? 60 : 0; for (let i = 0; i < cloudN; i++) { const x = r() * w, y = h * (.3 + r() * .2), s = 30 + r() * 60; for (let j = 0; j < 14; j++) { const px = x + (r() - .5) * s * 4, py = y - r() * s * .5, q = s * (.3 + r() * .5), d = c.createRadialGradient(px, py, 0, px, py, q); d.addColorStop(0, `rgba(${D.clouds},.22)`); d.addColorStop(1, `rgba(${D.clouds},0)`); c.fillStyle = d; c.fillRect(px - q, py - q, q * 2, q * 2); } }
    if (D.hills) for (const l of [0, 1]) { c.fillStyle = D.hills[l]; c.beginPath(); c.moveTo(0, h); let up = 1; for (let x = 0; x <= w; x += D.hills[3] ? 24 : 6) { up = -up; const y = h * (.495 + l * .025) - D.hills[2] * (.5 + .5 * Math.sin(x * .021 + l * 2) * Math.cos(x * .0093)) - (D.hills[3] ? up * 9 * r() : r() * 5); c.lineTo(x, y); } c.lineTo(w, h); c.fill(); }
  }) })));

  if (D.stars) { const p = []; for (let i = 0; i < 1400; i++) { const a = r() * 6.283, y = .06 + r() * .94, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 42, y * 42, Math.sin(a) * q * 42); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: '#fff8e4', size: 2.4, sizeAttenuation: false, transparent: true, opacity: D.moon ? .95 : .5 }))); }
  if (D.moon) { const m = new T.Mesh(new T.PlaneGeometry(13, 13), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(512, 512, c => { const g = c.createRadialGradient(256, 256, 90, 256, 256, 256); g.addColorStop(0, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.beginPath(); c.arc(256, 256, 92, 0, 7); c.fillStyle = '#fff4d6'; c.fill(); c.clip(); c.fillStyle = 'rgba(205,185,150,.35)'; for (const [x, y, q] of [[220, 225, 26], [285, 250, 17], [240, 300, 20], [300, 305, 11], [265, 195, 12]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }) })); m.position.set(1.4, 8.6, -39); scene.add(m); }

  // Пол
  const floor = add(scene, new T.CircleGeometry(6.4, 8, Math.PI / 8), mat('#fff', { roughness: .4, map: tex(1024, 1024, (c, w) => {
    const [kind, F1, F2, F3] = D.floor; c.fillStyle = F1; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2);
    if (kind === 'parquet') { c.save(); c.rotate(Math.PI / 4); for (let y = -24; y < 24; y++) for (let x = -8; x < 8; x++) { const a = 120, b = 30, px = x * a + y * b, py = y * b - x * 0; for (const v of [0, 1]) { c.fillStyle = [F1, F2, '#874e2a'][r() * 3 | 0]; c.strokeStyle = F3; c.lineWidth = 2; c.beginPath(); v ? c.rect(px + a - x * 0, py, b, a) : c.rect(px, py, a, b); c.fill(); c.stroke(); } } c.restore(); }
    if (kind === 'tiles') for (let y = -9; y < 9; y++) for (let x = -9; x < 9; x++) { c.fillStyle = (x + y) & 1 ? F1 : F2; c.fillRect(x * 58, y * 58, 57, 57); if ((x + y) & 1) { c.fillStyle = F3; c.save(); c.translate(x * 58 + 29, y * 58 + 29); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); } }
    if (kind === 'ice') { for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? F2 : F3; c.globalAlpha = .25; c.beginPath(); const x = (r() - .5) * w, y = (r() - .5) * w; for (let k = 0; k < 5; k++) c.lineTo(x + (r() - .5) * 340, y + (r() - .5) * 340); c.fill(); } c.globalAlpha = .9; c.strokeStyle = F3; for (let i = 0; i < 46; i++) { let x = (r() - .5) * w, y = (r() - .5) * w, a = r() * 6.3; c.lineWidth = .6 + r() * 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 42; y += Math.sin(a) * 42; c.lineTo(x, y); } c.stroke(); } return; }
    if (kind === 'star') { for (let q = 7; q > 0; q--) { c.beginPath(); c.arc(0, 0, q * 72, 0, 7); c.fillStyle = q % 2 ? F1 : F2; c.fill(); } for (const [n, R1, R2, o] of [[16, 470, 150, .35], [8, 400, 110, .7], [4, 440, 60, 1]]) for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const a = k * 6.2832 / n; c.globalAlpha = o; c.fillStyle = s < 0 ? F3 : '#a98341'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R1, Math.sin(a) * R1); c.lineTo(Math.cos(a + s * 3.14 / n) * R2, Math.sin(a + s * 3.14 / n) * R2); c.fill(); } c.globalAlpha = 1; return; }
    if (kind === 'radial') for (let q = 7; q > 0; q--) for (let k = 0; k < 32; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, q * 72, k * Math.PI / 16, (k + 1) * Math.PI / 16); c.fillStyle = (k + q) % 2 ? F1 : F2; c.fill(); }
    c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fillStyle = F3; c.fill(); c.strokeStyle = '#f0cf98'; c.lineWidth = 2; for (const p of flower(3)) { c.save(); c.scale(.62, .62); c.rotate(p.a * Math.PI / 180); c.stroke(new Path2D(p.d)); c.restore(); }
  }) })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  // Стена с аркой
  const wallShape = new T.Shape([[-SIDE / 2, 0], [SIDE / 2, 0], [SIDE / 2, WALL], [-SIDE / 2, WALL]].map(p => new T.Vector2(...p)));
  const arch = (w, y0) => { const p = new T.Path(); p.moveTo(-w, y0); p.lineTo(-w, SPR);
    if (D.arch === 'round') p.absarc(0, SPR, w, Math.PI, 0, true);
    else if (D.arch === 'gothic') { const t = SPR + w * 1.28; p.quadraticCurveTo(-w * .92, SPR + w * .8, 0, t); p.quadraticCurveTo(w * .92, SPR + w * .8, w, SPR); }
    else { p.lineTo(-w, SPR + 1.05); p.lineTo(w, SPR + 1.05); p.lineTo(w, SPR); }
    p.lineTo(w, y0); p.lineTo(-w, y0); return p; };
  wallShape.holes.push(arch(HW, .46));
  const wallG = new T.ExtrudeGeometry(wallShape, { depth: .72, bevelEnabled: false, curveSegments: 32 }); wallG.translate(0, 0, -.72);
  const ring = new T.Shape(arch(HW + .13, .46).getPoints(32)); ring.holes.push(arch(HW, .46));
  const ringG = new T.ExtrudeGeometry(ring, { depth: .07, bevelEnabled: false, curveSegments: 32 });
  const backG = new T.ShapeGeometry(new T.Shape(arch(HW + .05, .4).getPoints(32)));

  // Пионы: лепестки одним набором
  const petals = []; const petalG = new T.SphereGeometry(1, 8, 8, 0, 1.35, .45, 2), tmp = new T.Object3D(), pinks = D.bloom;
  function peony(p, s, c) { for (let l = 0; l < 5; l++) for (let k = 0; k < 6; k++) { tmp.position.copy(p); tmp.scale.set(s * (.3 + l * .17), s * (.42 + l * .1), s * (.3 + l * .17)); tmp.rotation.set((r() - .5) * .7, k * 1.05 + l * .5, (r() - .5) * .7); tmp.updateMatrix(); petals.push([tmp.matrix.clone(), new T.Color(c).multiplyScalar(.72 + l * .07)]); } }
  const vaseG = new T.LatheGeometry([[0, 0], [.07, 0], [.1, .05], [.12, .13], [.08, .22], [.05, .27], [.075, .31]].map(p => new T.Vector2(...p)), 24), leafG = new T.SphereGeometry(.17, 8, 6).scale(1, .12, .28).translate(.12, 0, 0), leaf = mat(D.hang === 'vine' ? '#3f8a55' : D.crystal ? '#8fc7cf' : '#6f8f78', { side: T.DoubleSide }), vaseM = mat(D.vase, { roughness: .25, side: T.DoubleSide });
  function bouquet(g, x, y, z, s, n) { const v = add(g, vaseG, vaseM, x, y, z); v.scale.setScalar(s); g.updateWorldMatrix(true, true);
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = i ? .1 * s * Math.sqrt(i) : 0; peony(new T.Vector3(x + Math.cos(a) * d, y + (.42 - d * .35 / s) * s, z + Math.sin(a) * d * .8).applyMatrix4(g.matrixWorld), .1 * s, pinks[(i + n) % 4]); }
    for (let i = 0; i < 5; i++) { const q = add(g, new T.SphereGeometry(.09 * s, 8, 6), leaf, x + Math.cos(i * 1.26) * .12 * s, y + .33 * s, z + Math.sin(i * 1.26) * .1 * s); q.scale.set(1, .25, .55); q.rotation.set(0, -i * 1.26, .5); } }

  // Книги
  const covers = [], homes = [];
  const bodyM = new T.MeshStandardMaterial({ roughness: .65, vertexColors: true }), pageC = new T.Color('#f6e7d8');
  function merge(parts) { const P = [], Q = [], C = [], I = []; for (const [w, h, d, x, z, c] of parts) { const g = new T.BoxGeometry(w, h, d), p = g.attributes.position, o = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i), p.getZ(i) + z); C.push(c.r, c.g, c.b); } Q.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + o); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
  function spine(b, t, h) { const W = b.big ? 224 : 112, H = Math.round(W * h / t); return tex(W, H, c => {
    c.fillStyle = b.color[0]; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.35, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = b.color[1]; for (const y of b.big ? [.05, .065, .925, .94] : [.06, .93]) c.fillRect(0, H * y, W, H * .006);
    c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle';
    const [l, s] = fit(c, b.title, H * .78, b.big ? 92 : 64, b.big && b.title.length > 13 ? 2 : 1), z = Math.min(s, W * (l.length > 1 ? .4 : .6)); c.font = `${z}px ${HEAD()}`;
    l.forEach((x, i) => c.fillText(x, 0, (i - (l.length - 1) / 2) * z)); }); }
  function makeBook(b) {
    const h = b.big ? .8 + r() * .1 : .64 + r() * .1, t = b.big ? .27 + r() * .06 : .15 + r() * .03, g = new T.Group(), e = .016, c = new T.Color(b.color[0]);
    const D = h * .7;
    add(g, merge([[e, h, D, t / 2 - e / 2, 0, c], [e, h, D, -t / 2 + e / 2, 0, c], [t, h, .03, 0, D / 2, c], [t - e * 2, h - .04, D - .03, 0, -.012, pageC]]), bodyM);
    add(g, new T.PlaneGeometry(t, h), mat('#fff', { map: spine(b, t, h), roughness: .55 }), 0, 0, D / 2 + .0162).castShadow = false;
    g.userData = { b, h, D, t }; g.children.forEach(o => { o.userData.g = g; covers.push(o); }); b.mesh = g; return g;
  }

  // Подвесной декор: лозы, сосульки, фонари
  const leaves = [], ice = [];
  function hang(g, i) {
    g.updateWorldMatrix(true, true); const cx = SIDE / 2, put = (L, x, y, z, s, rx, ry, rz) => { tmp.position.set(x, y, z); tmp.scale.set(...s); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); L.push(tmp.matrix.clone().premultiply(g.matrixWorld)); };
    if (D.hang === 'vine') {
      for (let k = 0; k < 62; k++) { const a = k * .42, y = .5 + k * .08; put(leaves, cx + Math.cos(a) * .22, y, .1 + Math.sin(a) * .22, [.085, .02, .055], r(), r() * 6, r()); if (k % 13 === 6) peony(new T.Vector3(cx + Math.cos(a) * .25, y, .1 + Math.sin(a) * .25).applyMatrix4(g.matrixWorld), .1, pinks[(k + i) % 4]); }
      for (let q = 0; q < 17; q++) { const x = -cx + .15 + q * (SIDE - .3) / 16, edge = Math.abs(x) / cx, n = 2 + (r() * 4 | 0) + (edge > .7 ? 7 * r() + 4 | 0 : 0); for (let k = 0; k < n; k++) for (const s of [-1, 1]) put(leaves, x + s * .05 + Math.sin(k + q) * .03, 5.75 - k * .11, .28 + r() * .06, [.08, .02, .05], r(), r() * 6, s * .7); }
    }
    if (D.hang === 'icicle') { for (let q = 0; q < 30; q++) { const h = .15 + r() * r() * .75, x = -cx + .1 + q * (SIDE - .2) / 29; put(ice, x, 5.76 - h / 2, .2, [.045, h, .045], Math.PI, r(), 0); } for (let q = 0; q < 5; q++) { const h = .25 + r() * .55; put(ice, cx + (r() - .5) * .7, h / 2, .5 + r() * .2, [.13, h, .13], (r() - .5) * .4, r(), (r() - .5) * .5); } }
    if (D.hang === 'lantern' || D.hang === 'globe') { const y = D.hang === 'globe' ? 3.7 : 4.3, z = .62; add(g, new T.CylinderGeometry(.012, .012, D.hang === 'globe' ? .5 : 1.4, 6), gold, cx, y + (D.hang === 'globe' ? -.3 : .8), z - .0); const glow = new T.MeshBasicMaterial({ color: '#ffe2a4' });
      if (D.hang === 'globe') { const arm = add(g, new T.CylinderGeometry(.02, .02, .5, 8), gold, cx, y - .5, .38); arm.rotation.x = Math.PI / 2; add(g, new T.SphereGeometry(.15, 20, 16), glow, cx, y, z, false); add(g, new T.CylinderGeometry(.1, .06, .08, 16), gold, cx, y - .15, z); }
      else { const s = add(g, new T.OctahedronGeometry(.17), glow, cx, y, z, false); s.scale.y = 1.5; for (const e of [-1, 1]) add(g, new T.ConeGeometry(.12, .12, 8), gold, cx, y + e * .27, z).rotation.x = e < 0 ? Math.PI : 0; }
      const halo = new T.Sprite(haloM); halo.scale.setScalar(1.5); halo.position.set(cx, y, z); g.add(halo); }
  }
  const haloM = new T.SpriteMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,205,120,.5)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }) });
  const orbM = mat(D.orb, { roughness: .15, metalness: .1, emissive: D.orbGlow || '#000', flatShading: !!D.crystal, map: D.globe ? tex(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a2b'; for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (.25 + r() * .5); c.beginPath(); for (let k = 0; k < 12; k++) c.lineTo(x + Math.cos(k * .52) * (18 + r() * 40), y + Math.sin(k * .52) * (12 + r() * 28)); c.fill(); } c.strokeStyle = 'rgba(80,40,15,.4)'; for (let k = 0; k <= 12; k++) { c.beginPath(); c.moveTo(k * w / 12, 0); c.lineTo(k * w / 12, h); c.moveTo(0, k * h / 12); c.lineTo(w, k * h / 12); c.stroke(); } }) : null });

  // Стороны зала
  const halls = [1, 2, 3, 5, 6, 7];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, g = new T.Group(); g.position.set(Math.sin(a) * A, 0, -Math.cos(a) * A); g.rotation.y = -a; scene.add(g);
    add(g, wallG, white); add(g, ringG, trim); add(g, new T.BoxGeometry(SIDE, .4, .1), trim, 0, .2, .04);
    // колонна на углу
    const cx = SIDE / 2, cz = .1; add(g, new T.CylinderGeometry(D.col === 4 ? .24 : .17, D.col === 4 ? .24 : .2, 5, D.col), trim, cx, 2.9, cz).rotation.y = D.col === 4 ? Math.PI / 4 - Math.PI / 8 : 0; add(g, new T.BoxGeometry(.56, .4, .56), trim, cx, .2, cz); add(g, new T.CylinderGeometry(.3, .18, .3, D.col), gold, cx, 5.5, cz); add(g, new T.BoxGeometry(.62, .14, .62), trim, cx, 5.72, cz);
    add(g, new T.BoxGeometry(SIDE + .3, .26, .4), trim, 0, 5.92, 0); add(g, new T.BoxGeometry(SIDE + .3, .05, .46), gold, 0, 5.77, 0);
    hang(g, i);
    const hi = halls.indexOf(i);
    if (hi < 0) { // окно
      for (const x of [-.45, .45]) add(g, new T.BoxGeometry(.05, 4.4, .06), trim, x, 2.6, -.25);
      for (const y of [1.5, 2.6, SPR]) add(g, new T.BoxGeometry(2 * HW, .05, .06), trim, 0, y, -.25);
      add(g, new T.BoxGeometry(2 * HW + .4, .1, .75), trim, 0, .46, -.05); bouquet(g, -.75, .51, .05, 1.7, 9); bouquet(g, .8, .51, .05, 1.3, 7); continue;
    }
    add(g, backG, wine, 0, 0, -.7).castShadow = false;
    for (const y of [.48, 1.55, 2.62, 3.68]) { add(g, new T.BoxGeometry(2 * HW, .06, .7), trim, 0, y, -.34); add(g, new T.BoxGeometry(2 * HW, .02, .02), gold, 0, y, .015); }
    const name = add(g, new T.PlaneGeometry(2.3, .72), new T.MeshBasicMaterial({ transparent: true, map: tex(1024, 320, (c, w, h) => { c.fillStyle = D.label; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `170px ${HEAD()}`; c.fillText(HALLS[base + hi].name, w / 2, h / 2); }) }), 0, 4.22, -.6, false);
    // расстановка
    const mine = BOOKS.filter(b => b.hall === base + hi).map(makeBook), bigs = mine.filter(m => m.userData.b.big), ws = mine.filter(m => !m.userData.b.big), rows = [[], [], []], wide = [0, 0, 0];
    // каждую книгу ставим туда, где свободнее; большие вперемешку с маленькими
    const every = Math.ceil(ws.length / bigs.length); ws.forEach((m, k) => { for (const q of k % every === 1 ? [bigs.shift(), m] : [m]) if (q) { const s = wide.indexOf(Math.min(...wide)); rows[s].push(q); wide[s] += q.userData.t + .008; } });
    for (const q of bigs) { const s = wide.indexOf(Math.min(...wide)); rows[s].push(q); wide[s] += q.userData.t + .008; }
    for (let s = 0; s < 3; s++) {
      const y = [2.65, 1.58, .51][s], ms = rows[s];
      const total = ms.reduce((q, m) => q + m.userData.t + .008, 0), flip = (s + hi) % 2, space = 2 * HW - .08 - total;
      let x = flip ? HW - .04 - total : -HW + .04;
      ms.forEach((m, k) => { const u = m.userData; m.position.set(x + u.t / 2, y + u.h / 2, -.03 - u.D / 2 - r() * .03); x += u.t + .008; g.add(m); });
      const ox = flip ? -HW + space / 2 : HW - space / 2;
      const kind = (s + hi + base / 6) % 3;
      if (space < .34) continue;
      if (kind === 0) bouquet(g, ox, y, -.3, space > .8 ? 1.35 : 1, 6);
      else if (kind === 1) { add(g, new T.TorusGeometry(.13, .025, 10, 28), gold, ox, y + .03, -.3).rotation.x = Math.PI / 2; add(g, D.crystal ? new T.IcosahedronGeometry(.21) : new T.SphereGeometry(.2, 32, 24), orbM, ox, y + .22, -.3); }
      else if (D.prop === 'crystal') for (let k = 0; k < 5; k++) { const h = [.55, .36, .3, .22, .18][k], q = add(g, new T.CylinderGeometry(0, .07, h, 6), orbM, ox + [0, .13, -.13, .22, -.2][k], y + h / 2 + .02, -.3 + [0, .06, .04, 0, .08][k]); q.rotation.z = [0, -.25, .28, -.5, .45][k]; }
      else if (D.prop === 'pot') { add(g, new T.CylinderGeometry(.16, .11, .24, 20), vaseM, ox, y + .13, -.3); add(g, new T.CylinderGeometry(.18, .18, .06, 20), vaseM, ox, y + .24, -.3); for (let k = 0; k < 22; k++) { const a = k * 2.4, q = add(g, leafG, leaf, ox + Math.cos(a) * .07, y + .36 + k * .006, -.3 + Math.sin(a) * .07); q.rotation.set(0, -a, 1.35 - k * .012 - (k % 3) * .35); } }
      else for (let k = 0; k < 3; k++) { const h = [.42, .28, .2][k], px = ox + [-.02, .17, -.18][k], pz = [-.38, -.24, -.22][k]; add(g, new T.CylinderGeometry(.055, .06, h, 16), vaseM, px, y + h / 2 + .02, pz); add(g, new T.CylinderGeometry(.09, .09, .02, 20), gold, px, y + .01, pz); const f = add(g, new T.SphereGeometry(.018, 8, 8), new T.MeshBasicMaterial({ color: '#ffc27a' }), px, y + h + .06, pz, false); f.scale.y = 2.2; }
    }
  }
  // Купол
  const prof = [], RR = 5.7; for (let k = 0; k <= 24; k++) { const a = k / 24 * 1.36; prof.push(new T.Vector2(Math.cos(a) * RR, 6 + Math.sin(a) * 3.6)); }
  if (D.dome) add(scene, new T.LatheGeometry(prof, 48), mat(D.dome, { side: T.DoubleSide }));
  const curve = new T.CatmullRomCurve3(prof.map(p => new T.Vector3(p.x - .04, p.y - .03, 0))), ribG = new T.TubeGeometry(curve, 24, .05, 6);
  for (let k = 0; k < 16; k++) add(scene, ribG, trim, 0, 0, 0, false).rotation.y = k * Math.PI / 8 + Math.PI / 16;
  for (const k of [6, 12, 18, 24]) { const q = add(scene, new T.TorusGeometry(prof[k].x - .04, k === 24 ? .1 : .045, 8, 64), k === 24 ? gold : trim, 0, prof[k].y - .03, 0, false); q.rotation.x = Math.PI / 2; }

  const im = new T.InstancedMesh(petalG, mat('#fff', { side: T.DoubleSide }), petals.length); petals.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.castShadow = true; scene.add(im);
  for (const [L, G, M] of [[leaves, new T.SphereGeometry(1, 7, 5), leaf], [ice, new T.ConeGeometry(1, 1, 6), orbM]]) if (L.length) { const q = new T.InstancedMesh(G, M, L.length); L.forEach((m, i) => q.setMatrixAt(i, m)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; scene.add(q); }
  // Летящие лепестки, снег, светлячки
  const [FM, FC, FN, FS] = D.fly, N = calm ? 0 : FN, fly = new T.InstancedMesh(new T.SphereGeometry(.045, 6, 4, 0, 1.6, .6, 1.3), FM === 'float' ? new T.MeshBasicMaterial({ color: FC, side: T.DoubleSide }) : mat(FC, { side: T.DoubleSide }), Math.max(N, 1)); fly.frustumCulled = false; if (N) scene.add(fly);
  const fp = Array.from({ length: N }, () => [(r() - .5) * 8, r() * 8, (r() - .5) * 8, r() * 6, .15 + r() * .2]);
  // Лучи из окна
  const ray = tex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,238,220,.5)'); g.addColorStop(1, 'rgba(255,238,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  for (const x of [-.9, 0, .9]) { const p = add(scene, new T.PlaneGeometry(.75, 5.6), new T.MeshBasicMaterial({ map: ray, transparent: true, opacity: D.ray, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), x + .45, 2.5, -3.1, false); p.rotation.set(-.98, 0, .1); }

  // Камера
  const view = { yaw: 0, pitch: 0, z: 0 }, goal = { yaw: 0, pitch: 0, z: 0 }; let zNear = 1.2, W = 1, H = 1, tan = 1, TOP = 0;
  const FAR = -3.5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function size() { TOP = document.querySelector('header').offsetHeight; W = innerWidth; H = Math.max(120, innerHeight - TOP - document.querySelector('nav').offsetHeight); cv.style.top = TOP + 'px'; cv.style.height = H + 'px'; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); tan = Math.tan(cam.fov * Math.PI / 360); zNear = clamp(A - Math.max(5, 2.95 / (2 * tan * cam.aspect)), FAR, 1.2); }
  size(); goal.z = view.z = FAR; addEventListener('resize', () => { size(); dirty = true; }, on);
  if (keep) { Object.assign(view, keep); Object.assign(goal, keep); }
  $('halls').innerHTML = `<button data-h="-1">Весь зал</button>` + HALLS.slice(base, base + 6).map((h, i) => `<button data-h="${i}">${h.name}</button>`).join('');
  function face(h, now) { const a = h < 0 ? 0 : halls[h] * Math.PI / 4; goal.yaw = a + Math.round((goal.yaw - a) / 6.2831853) * 6.2831853; goal.pitch = 0; goal.z = h < 0 ? FAR : zNear; mark(); }
  $('halls').onclick = e => { const t = e.target.closest('[data-h]'); if (t && !R.b) { face(+t.dataset.h); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } };
  let cur = null;
  function mark() { const s = ((Math.round(goal.yaw / (Math.PI / 4)) % 8) + 8) % 8, wideView = goal.z <= FAR + .05 && s === 0, h = wideView ? -1 : halls.indexOf(s); document.body.classList.toggle('near', !wideView);
    if (h === cur) return; cur = h; $('halls').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === h && (h >= 0 || wideView))); }
  if (!keep && W / H < .8) face(0); // на телефоне зал сразу поворачивается к книгам
  mark();

  // Управление
  const ptr = new Map(); let moved = 0, pinch = 0, hover = null; const ray3 = new T.Raycaster(), v2 = new T.Vector2();
  function pick(e) { v2.set(e.clientX / W * 2 - 1, 1 - (e.clientY - TOP) / H * 2); ray3.setFromCamera(v2, cam); return ray3.intersectObjects(covers, false)[0]?.object.userData.g || null; }
  function setHover(g) { if (g === hover) return; hover = g; cv.classList.toggle('on', !!g); $('tip').classList.toggle('on', !!g); if (g) $('tip').textContent = g.userData.b.title; }
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!ptr.size) moved = 0; ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; }, on);
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && !R.b) setHover(pick(e)); return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (R.b) return;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) goal.z = clamp(goal.z + (d - pinch) * .015, FAR, 2.6); pinch = d; mark(); return; }
    if (moved > 7) { cv.classList.add('drag'); setHover(null); goal.yaw -= dx / H * 1.7; goal.pitch = clamp(goal.pitch + dy / H * 1.2, -.45, .75); mark(); } }, on);
  const up = e => { const had = ptr.delete(e.pointerId); cv.classList.remove('drag'); if (had && e.type === 'pointerup' && moved < 8 && !ptr.size && !R.b) { const g = pick(e); if (g) openBook(g.userData.b); } };
  cv.addEventListener('pointerup', up, on); cv.addEventListener('pointercancel', up, on); cv.addEventListener('pointerleave', () => setHover(null), on);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (R.b) return; goal.z = clamp(goal.z - e.deltaY * .004, FAR, 2.6); mark(); }, { passive: false, ...on });
  addEventListener('keydown', e => { if (R.b || $('cat').open) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { goal.yaw = (Math.round(goal.yaw / (Math.PI / 4)) + d) * Math.PI / 4; if (goal.z <= FAR + .05) goal.z = zNear; mark(); } }, on);

  // Полёт книги
  let flight = null; const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  function flyTo(g, path, ms) { return new Promise(done => { flight = { g, path, ms: calm ? 1 : ms, t0: performance.now(), done }; }); }
  const wait = ms => new Promise(q => setTimeout(q, ms));
  from3d = {
    async take(b, canvas) {
      const g = b.mesh, u = g.userData; setHover(null);
      const need = halls[b.hall % 6] * Math.PI / 4, off = Math.abs(Math.atan2(Math.sin(need - view.yaw), Math.cos(need - view.yaw)));
      if (off > .5) { face(b.hall % 6); await wait(calm ? 50 : 1300); }
      goal.yaw = view.yaw; goal.pitch = view.pitch; goal.z = view.z;
      u.home = { p: g.parent, pos: g.position.clone() }; u.home.pos.z = u.z0 ?? u.home.pos.z;
      if (!u.cover) { const t = new T.CanvasTexture(canvas); t.colorSpace = T.SRGBColorSpace; u.cover = new T.Mesh(new T.PlaneGeometry(u.D, u.h), new T.MeshBasicMaterial({ map: t })); u.cover.rotation.y = Math.PI / 2; u.cover.position.x = u.t / 2 + .002; g.add(u.cover); }
      scene.attach(g); cam.updateMatrixWorld();
      const p0 = g.position.clone(), q0 = g.quaternion.clone(), out = new T.Vector3(0, 0, 1).applyQuaternion(q0), p1 = p0.clone().addScaledVector(out, u.D + .1);
      const d = u.h / (R.h / H * 2 * tan), px = ((R.x + R.w / 2) / W * 2 - 1) * tan * cam.aspect * d, py = (1 - (R.y - TOP + R.h / 2) / H * 2) * tan * d;
      const p2 = new T.Vector3(px, py, -d - u.t / 2).applyMatrix4(cam.matrixWorld), q2 = cam.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 2));
      u.path = [p0, q0, p1, p2, q2]; await flyTo(g, u.path, 1500); setTimeout(() => { if (R.b === b) paused = true; }, 400);
    },
    async put(b) { const g = b.mesh, u = g.userData, [p0, q0, p1, p2, q2] = u.path; paused = false; await flyTo(g, [p2, q2, p1, p0, q0, true], 1200); u.home.p.attach(g); g.position.copy(u.home.pos); g.rotation.set(0, 0, 0); gl.shadowMap.needsUpdate = true; }
  };

  let paused = false, dirty = true, last = 0; const o3 = new T.Object3D();
  gl.shadowMap.needsUpdate = true;
  function frame(t) {
    if (dead) return; requestAnimationFrame(frame); if (paused && !dirty) return; dirty = false; const dt = Math.min(.05, (t - last) / 1000); last = t;
    const k = calm ? 1 : 1 - Math.exp(-dt * 4.5); for (const q in view) view[q] += (goal[q] - view[q]) * k;
    const s = Math.sin(view.yaw), c = -Math.cos(view.yaw); cam.position.set(s * view.z, 2.2, c * view.z); cam.lookAt(cam.position.x + s, 2.2 + Math.tan(view.pitch) - (view.z < 0 ? 0 : .03), cam.position.z + c);
    if (hover !== null || homes.length) { if (hover && !homes.includes(hover)) homes.push(hover); for (let i = homes.length; i--;) { const g = homes[i]; if (g.parent === scene) { homes.splice(i, 1); continue; } g.userData.z0 ??= g.position.z; const to = g.userData.z0 + (g === hover ? .14 : 0); g.position.z += (to - g.position.z) * Math.min(1, dt * 12); if (g !== hover && Math.abs(to - g.position.z) < .001) { g.position.z = to; homes.splice(i, 1); } } }
    if (flight) { const f = flight, u = Math.min(1, (performance.now() - f.t0) / f.ms), [a, qa, m, b, qb, back] = f.path, x = ease(u), cut = back ? .68 : .32;
      if (x < cut) { const y = x / cut; f.g.position.lerpVectors(a, m, y); back ? f.g.quaternion.slerpQuaternions(qa, qb, y) : f.g.quaternion.copy(qa); }
      else { const y = (x - cut) / (1 - cut); f.g.position.lerpVectors(m, b, y); back ? f.g.quaternion.copy(qb) : f.g.quaternion.slerpQuaternions(qa, qb, y); }
      if (u === 1) { flight = null; f.done(); } }
    for (let i = 0; i < N; i++) { const p = fp[i], w = t / 1000 + p[3]; p[1] -= FM === 'float' ? Math.sin(w * .8) * .12 * dt : p[4] * dt; if (p[1] < 0) p[1] = 8; o3.position.set(p[0] + Math.sin(w * .7) * .4, p[1], p[2] + Math.cos(w * .5) * .4); o3.rotation.set(w, w * .7, w * .4); o3.scale.setScalar(FS); o3.updateMatrix(); fly.setMatrixAt(i, o3.matrix); } if (N) fly.instanceMatrix.needsUpdate = true;
    gl.render(scene, cam);
  }
  requestAnimationFrame(frame);
  return () => { dead = true; off.abort(); setHover(null); // освобождаем память перед новым залом
    scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); sun.shadow.map?.dispose(); return { ...goal }; };
  }
})();
