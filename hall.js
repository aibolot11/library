// Трёхмерный зал: восьмигранная ротонда, шесть стеллажей и два окна
(async () => {
  if (!window.THREE) return fallback();
  const T = THREE, cv = $('hall'); let gl;
  try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch { return fallback(); }
  function fallback() { $('lead').textContent = 'Трёхмерный зал не открылся на этом устройстве, но все книги ждут в каталоге.'; }
  let stop = null, turnNo = 0; const HAND = []; // букет в руке: переживает смену этажа и дизайна
  rebuild = async () => {
    const no = ++turnNo;
    await Promise.race([document.fonts.load(`600 40px "${DS.font}"`, 'Библиотека'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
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
  const LOW = window.LOWQ ?? (innerWidth < 760 || matchMedia('(pointer: coarse)').matches), wind = { value: 0 }, flames = [];

  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = D.expo || 1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .05, 100); scene.add(cam);
  const A = 5.2, SIDE = 2 * A * Math.tan(Math.PI / 8), HW = 1.35, SPR = 3.68, WALL = 6;
  const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
  const r = rng(7), tex = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w; k.height = h; draw(k.getContext('2d'), w, h); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const add = (p, g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; p.add(o); return o; };

  const grain = D.wood && tex(512, 512, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); for (let i = 0; i < 170; i++) { const x = r() * w, a = r() * 14; c.strokeStyle = `rgba(60,25,8,${.05 + r() * .16})`; c.lineWidth = .6 + r() * 2.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + a, w * .3, x - a, w * .7, x, w); c.stroke(); } });
  if (grain) grain.wrapS = grain.wrapT = T.RepeatWrapping;
  // Мрамор: мягкие облака и прожилки, плюс мелкий рельеф
  const stone = !grain && tex(1024, 1024, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * w, q = 60 + r() * 200, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(120,95,100,${.03 + r() * .04})`); g.addColorStop(1, 'rgba(120,95,100,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 34; i++) { let x = r() * w, y = r() * w, a = .5 + r() * .7; const o = .06 + r() * .2; for (let k = 0; k < 46; k++) { const x2 = x + Math.cos(a) * 16, y2 = y + Math.sin(a) * 16; c.strokeStyle = `rgba(105,80,88,${o * (.35 + r() * .65)})`; c.lineWidth = .5 + r() * (i % 6 ? 1.2 : 3.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); x = x2; y = y2; a += (r() - .5) * .75; } } });
  const night = D.dark && tex(1024, 1024, (c, w) => { c.fillStyle = '#1d1c1f'; c.fillRect(0, 0, w, w); // чёрный мрамор с белыми прожилками
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, q = 60 + r() * 190, g = c.createRadialGradient(x, y, 0, x, y, q), v = i % 2 ? '70,68,74' : '4,4,6'; g.addColorStop(0, `rgba(${v},.22)`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 30; i++) { let x = r() * w, y = r() * w, a = .5 + r() * .7; const o = .1 + r() * .42; for (let k = 0; k < 50; k++) { const x2 = x + Math.cos(a) * 16, y2 = y + Math.sin(a) * 16; c.strokeStyle = `rgba(232,228,226,${o * (.25 + r() * .75)})`; c.lineWidth = .5 + r() * (i % 5 ? 1.1 : 3.2); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); x = x2; y = y2; a += (r() - .5) * .75; } } });
  if (night) { night.wrapS = night.wrapT = T.RepeatWrapping; night.repeat.set(.32, .32); }
  const rough = tex(256, 256, (c, w) => { const d = c.createImageData(w, w); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + r() * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }); rough.colorSpace = T.NoColorSpace;
  for (const q of [stone, rough]) if (q) q.wrapS = q.wrapT = T.RepeatWrapping; if (stone) stone.repeat.set(.32, .32); rough.repeat.set(3, 3);
  const surf = grain || stone, phys = (color, o) => new T.MeshPhysicalMaterial({ color, roughness: .5, ...o });
  const white = mat(D.wall, { map: night || surf, roughness: night ? .26 : grain ? .55 : .5, bumpMap: grain || null, bumpScale: 1.5, flatShading: !!D.crystal });
  const trim = phys(D.trim, { roughness: D.crystal ? .1 : .32, map: surf, clearcoat: .45, clearcoatRoughness: .2, bumpMap: grain || null, bumpScale: 1.2, flatShading: !!D.crystal });
  const niche = tex(512, 1024, (c, w, h) => { // тени в глубине полок
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const Y = y => h - (y - .4) / 5.2 * h, dark = (x, y, W, H, x0, y0, x1, y1, o) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(12,4,8,${o})`); g.addColorStop(1, 'rgba(12,4,8,0)'); c.fillStyle = g; c.fillRect(x, y, W, H); };
    for (const y of [1.55, 2.62, 3.68]) dark(0, Y(y), w, 120, 0, Y(y), 0, Y(y) + 120, .62); for (const y of [.48, 1.55, 2.62, 3.68]) dark(0, Y(y) - 45, w, 45, 0, Y(y), 0, Y(y) - 45, .4);
    dark(0, 0, 90, h, 0, 0, 90, 0, .55); dark(w - 90, 0, 90, h, w, 0, w - 90, 0, .55); });
  const wine = mat(D.back, { map: niche, roughness: .85, bumpMap: rough, bumpScale: .4 }), gold = mat(D.metal, { roughness: .24, metalness: .92, envMapIntensity: 1.5 });

  // Свет
  scene.add(new T.HemisphereLight(D.hemi[0], D.hemi[1], D.hemi[2] * .62));
  const sun = new T.DirectionalLight(D.sun[0], D.sun[1] * 1.9); sun.position.set(-3.6, 11, -15); sun.target.position.set(0, 0, 1.2); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 36 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3.5;
  const lamp = new T.PointLight(...D.lamp, 14, 1.6); lamp.position.set(0, 3.6, 0); scene.add(lamp);

  // Небо
  const sky = new T.Mesh(new T.SphereGeometry(45, 32, 24), new T.MeshBasicMaterial({ side: T.BackSide, toneMapped: false, map: tex(2048, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, h * .2, 0, h * .6); D.sky.forEach((q, i) => g.addColorStop([0, .45, .75, 1][i], q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (D.aurora) for (let i = 0; i < 420; i++) { const x = i / 420 * w, y = h * (.36 + Math.sin(i * .09) * .035 + Math.sin(i * .031) * .03), q = c.createLinearGradient(0, y - 130, 0, y); q.addColorStop(0, 'rgba(180,140,255,0)'); q.addColorStop(.6, 'rgba(120,235,215,.28)'); q.addColorStop(1, 'rgba(160,255,225,0)'); c.fillStyle = q; c.fillRect(x, y - 130, 7, 130); }
    const cloudN = D.clouds ? 60 : 0; for (let i = 0; i < cloudN; i++) { const x = r() * w, y = h * (.3 + r() * .2), s = 30 + r() * 60; for (let j = 0; j < 14; j++) { const px = x + (r() - .5) * s * 4, py = y - r() * s * .5, q = s * (.3 + r() * .5), d = c.createRadialGradient(px, py, 0, px, py, q); d.addColorStop(0, `rgba(${D.clouds},.22)`); d.addColorStop(1, `rgba(${D.clouds},0)`); c.fillStyle = d; c.fillRect(px - q, py - q, q * 2, q * 2); } }
    if (D.hills) for (const l of [0, 1]) { c.fillStyle = D.hills[l]; c.beginPath(); c.moveTo(0, h); let up = 1; for (let x = 0; x <= w; x += D.hills[3] ? 24 : 6) { up = -up; const y = h * (.495 + l * .025) - D.hills[2] * (.5 + .5 * Math.sin(x * .021 + l * 2) * Math.cos(x * .0093)) - (D.hills[3] ? up * 9 * r() : r() * 5); c.lineTo(x, y); } c.lineTo(w, h); c.fill(); }
  }) })); scene.add(sky);

  if (D.stars) { const p = []; for (let i = 0; i < 1400; i++) { const a = r() * 6.283, y = .06 + r() * .94, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 42, y * 42, Math.sin(a) * q * 42); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: '#fff8e4', size: 2.4, sizeAttenuation: false, transparent: true, opacity: D.moon ? .95 : .5 }))); }
  if (D.moon) { const m = new T.Mesh(new T.PlaneGeometry(13, 13), new T.MeshBasicMaterial({ color: D.moon === true ? '#ffffff' : D.moon, transparent: true, depthWrite: false, map: tex(512, 512, c => { const g = c.createRadialGradient(256, 256, 90, 256, 256, 256); g.addColorStop(0, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.beginPath(); c.arc(256, 256, 92, 0, 7); c.fillStyle = '#fff4d6'; c.fill(); c.clip(); c.fillStyle = 'rgba(205,185,150,.35)'; for (const [x, y, q] of [[220, 225, 26], [285, 250, 17], [240, 300, 20], [300, 305, 11], [265, 195, 12]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }) })); m.position.set(1.4, 8.6, -39); scene.add(m); }

  // Пол
  const floor = add(scene, new T.CircleGeometry(6.4, 8, Math.PI / 8), phys('#fff', { roughness: grain ? .38 : .2, clearcoat: .6, clearcoatRoughness: .12, map: tex(1024, 1024, (c, w) => {
    const [kind, F1, F2, F3] = D.floor; c.fillStyle = F1; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2);
    if (kind === 'parquet') { c.save(); c.rotate(Math.PI / 4); for (let y = -24; y < 24; y++) for (let x = -8; x < 8; x++) { const a = 120, b = 30, px = x * a + y * b, py = y * b - x * 0; for (const v of [0, 1]) { c.fillStyle = [F1, F2, '#6a4832'][r() * 3 | 0]; c.strokeStyle = F3; c.lineWidth = 2; c.beginPath(); v ? c.rect(px + a - x * 0, py, b, a) : c.rect(px, py, a, b); c.fill(); c.stroke(); } } c.restore(); }
    if (kind === 'tiles') for (let y = -9; y < 9; y++) for (let x = -9; x < 9; x++) { c.fillStyle = (x + y) & 1 ? F1 : F2; c.fillRect(x * 58, y * 58, 57, 57); if ((x + y) & 1) { c.fillStyle = F3; c.save(); c.translate(x * 58 + 29, y * 58 + 29); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); } }
    if (kind === 'ice') { for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? F2 : F3; c.globalAlpha = .25; c.beginPath(); const x = (r() - .5) * w, y = (r() - .5) * w; for (let k = 0; k < 5; k++) c.lineTo(x + (r() - .5) * 340, y + (r() - .5) * 340); c.fill(); } c.globalAlpha = .9; c.strokeStyle = F3; for (let i = 0; i < 46; i++) { let x = (r() - .5) * w, y = (r() - .5) * w, a = r() * 6.3; c.lineWidth = .6 + r() * 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 42; y += Math.sin(a) * 42; c.lineTo(x, y); } c.stroke(); } return; }
    if (kind === 'star') { for (let q = 7; q > 0; q--) { c.beginPath(); c.arc(0, 0, q * 72, 0, 7); c.fillStyle = q % 2 ? F1 : F2; c.fill(); } for (const [n, R1, R2, o] of [[16, 470, 150, .35], [8, 400, 110, .7], [4, 440, 60, 1]]) for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const a = k * 6.2832 / n; c.globalAlpha = o; c.fillStyle = s < 0 ? F3 : '#a98341'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R1, Math.sin(a) * R1); c.lineTo(Math.cos(a + s * 3.14 / n) * R2, Math.sin(a + s * 3.14 / n) * R2); c.fill(); } c.globalAlpha = 1; return; }
    if (kind === 'radial') for (let q = 7; q > 0; q--) for (let k = 0; k < 32; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, q * 72, k * Math.PI / 16, (k + 1) * Math.PI / 16); c.fillStyle = (k + q) % 2 ? F1 : F2; c.fill(); }
    c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fillStyle = F3; c.fill(); c.strokeStyle = '#f0cf98'; c.lineWidth = 2; for (const p of flower(3)) { c.save(); c.scale(.62, .62); c.rotate(p.a * Math.PI / 180); c.stroke(new Path2D(p.d)); c.restore(); }
  }) })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  // Отражение в полированном полу: второй, перевёрнутый взгляд на зал
  const mir = { on: !LOW, cam: new T.PerspectiveCamera(), rt: new T.WebGLRenderTarget(1024, 640, { type: T.HalfFloatType, samples: 2 }), tex: { value: null }, mat: { value: new T.Matrix4() }, k: { value: LOW ? 0 : 1 } }; mir.tex.value = mir.rt.texture;
  floor.material.onBeforeCompile = q => { Object.assign(q.uniforms, { rTex: mir.tex, rMat: mir.mat, rK: mir.k });
    q.vertexShader = 'uniform mat4 rMat; varying vec4 vRef;\n' + q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vRef = rMat * modelMatrix * vec4(transformed, 1.0);');
    q.fragmentShader = 'uniform sampler2D rTex; uniform float rK; varying vec4 vRef;\n' + q.fragmentShader.replace('#include <opaque_fragment>', `vec2 rUv = vRef.xy / vRef.w; vec3 rC = vec3(0.0); for (int i = -2; i <= 2; i++) { rC += texture2D(rTex, rUv + vec2(float(i) * .0014, 0.0)).rgb + texture2D(rTex, rUv + vec2(0.0, float(i) * .0026)).rgb; } rC *= .1;
      float rF = .1 + .62 * pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 2.4); outgoingLight = mix(outgoingLight, rC, clamp(rF, 0.0, .6) * rK);
      #include <opaque_fragment>`); };
  function mirror() { const p = cam.position, d = cam.getWorldDirection(new T.Vector3()), m = mir.cam; m.fov = cam.fov; m.aspect = cam.aspect; m.near = cam.near; m.far = cam.far; m.updateProjectionMatrix(); m.position.set(p.x, -p.y, p.z); m.up.set(0, -1, 0); m.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); m.updateMatrixWorld();
    mir.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse); floor.visible = false; gl.setRenderTarget(mir.rt); gl.render(scene, m); gl.setRenderTarget(null); floor.visible = true; }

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
  const backG = new T.ShapeGeometry(new T.Shape(arch(HW + .05, .4).getPoints(32))); { const p = backG.attributes.position, u = backG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2.8 + .5, (p.getY(i) - .4) / 5.2); }

  // Цветы
  const tmp = new T.Object3D(), pinks = D.bloom, set = GARDEN[DKEY], garden = makeGarden(T, { r, low: LOW, wind, set }), Yup = new T.Vector3(0, 1, 0);
  const vaseG = new T.LatheGeometry([[0, 0], [.07, 0], [.1, .05], [.12, .13], [.08, .22], [.05, .27], [.075, .31], [.068, .315], [.045, .27], [.05, .2]].map(p => new T.Vector2(...p)), 40), leafG = new T.SphereGeometry(.17, 8, 6).scale(1, .12, .28).translate(.12, 0, 0), leaf = mat(D.hang === 'vine' ? '#3f8a55' : D.crystal ? '#8fc7cf' : '#6f8f78', { side: T.DoubleSide }), vaseM = phys(D.vase, { roughness: .28, clearcoat: 1, clearcoatRoughness: .06 });
  let bq = 0; const LILIES = [['redlily'], ['whitelily']], darkVase = phys(D.dark ? '#f7f5f3' : '#0b080a', { roughness: .2, envMapIntensity: .55, clearcoat: 1, clearcoatRoughness: .05 });
  function bouquet(g, x, y, z, s, n, R = .17, size = .075, pool = null) { const v = add(g, vaseG, pool ? darkVase : vaseM, x, y, z); v.scale.setScalar(s); g.updateWorldMatrix(true, true); garden.bunch(new T.Vector3(x, y + .3 * s, z).applyMatrix4(g.matrixWorld), R * s, LOW ? Math.ceil(n * .7) : n, size * s, pool ? 0 : bq++, n > 9, pool); }
  function garland(g, i) { // гирлянда вокруг окна
    const pts = arch(HW + .2, .7).getSpacedPoints(LOW ? 60 : 110).filter(p => p.y > .75); pts.forEach((p, k) => { const w = new T.Vector3(p.x + (r() - .5) * .2, p.y + (r() - .5) * .16, .12 + r() * .05).applyMatrix4(g.matrixWorld), d = new T.Vector3((r() - .5) * .9, (r() - .5) * .9, 1).transformDirection(g.matrixWorld);
      if (!LOW || k % 2 === 0) garden.bloom(set.kinds.includes('rose') && k % 4 ? 'rose' : set.kinds[(k >> 2) % set.kinds.length], w, d, k % 5 ? .075 + r() * .03 : .125, set.colors[(k * 3 + i) % set.colors.length]);
      for (let q = 0; q < 3; q++) garden.leaf(w, new T.Vector3((r() - .5) * 2, (r() - .5) * 2, .5).transformDirection(g.matrixWorld), .12 + r() * .06, ['#3f7044', '#5b8b52', '#48794f'][q]); }); }

  // Книги
  const covers = [], homes = [], walls = [];
  const bodyM = new T.MeshStandardMaterial({ roughness: .65, vertexColors: true }), pageC = new T.Color('#f6e7d8');
  function merge(parts) { const P = [], Q = [], C = [], I = []; for (const [w, h, d, x, z, c] of parts) { const g = new T.BoxGeometry(w, h, d), p = g.attributes.position, o = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i), p.getZ(i) + z); C.push(c.r, c.g, c.b); } Q.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + o); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
  function spine(b, t, h) { const W = b.big ? 224 : 112, H = Math.round(W * h / t); return tex(W, H, c => {
    c.fillStyle = b.color[0]; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.35, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = b.color[1]; for (const y of b.big ? [.05, .065, .925, .94] : [.06, .93]) c.fillRect(0, H * y, W, H * .006);
    for (let i = 0; i < W * H / 260; i++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); } // зерно кожи
    for (const y of b.big ? [.1, .885] : [.105, .88]) { const q = c.createLinearGradient(0, H * y, 0, H * (y + .022)); q.addColorStop(0, 'rgba(0,0,0,.35)'); q.addColorStop(.3, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = q; c.fillRect(0, H * y, W, H * .022); }
    c.fillStyle = b.color[1]; c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle';
    const [l, s] = fit(c, b.title, H * .72, b.big ? 92 : 64, b.big && b.title.length > 13 ? 2 : 1), z = Math.min(s, W * (l.length > 1 ? .4 : .6)); c.font = `600 ${z}px ${HEAD()}`;
    l.forEach((x, i) => c.fillText(x, 0, (i - (l.length - 1) / 2) * z)); }); }
  function makeBook(b) {
    const h = b.big ? .8 + r() * .1 : .64 + r() * .1, t = b.big ? .27 + r() * .06 : .15 + r() * .03, g = new T.Group(), e = .016, c = new T.Color(b.color[0]);
    const D = h * .7;
    add(g, merge([[e, h, D, t / 2 - e / 2, 0, c], [e, h, D, -t / 2 + e / 2, 0, c], [t, h, .03, 0, D / 2, c], [t - e * 2, h - .04, D - .03, 0, -.012, pageC]]), bodyM);
    const sg = new T.PlaneGeometry(t, h, 8, 1), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.cos(sp.getX(i) / t * Math.PI) * Math.min(.035, t * .16)); sg.computeVertexNormals();
    add(g, sg, mat('#fff', { map: spine(b, t, h), roughness: .42, bumpMap: rough, bumpScale: .35 }), 0, 0, D / 2 + .0155).castShadow = false;
    g.userData = { b, h, D, t }; g.children.forEach(o => { o.userData.g = g; covers.push(o); }); b.mesh = g; return g;
  }

  // Подвесной декор: лозы, сосульки, фонари
  const leaves = [], ice = [];
  function hang(g, i) {
    g.updateWorldMatrix(true, true); const cx = SIDE / 2, put = (L, x, y, z, s, rx, ry, rz) => { tmp.position.set(x, y, z); tmp.scale.set(...s); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); L.push(tmp.matrix.clone().premultiply(g.matrixWorld)); };
    if (D.hang === 'vine') {
      for (let k = 0; k < 62; k++) { const a = k * .42, y = .5 + k * .08; put(leaves, cx + Math.cos(a) * .22, y, .1 + Math.sin(a) * .22, [.085, .02, .055], r(), r() * 6, r()); if (k % 5 === 2) { const w = new T.Vector3(Math.cos(a), .3, Math.sin(a)).transformDirection(g.matrixWorld); garden.bloom(set.kinds[(k + i) % set.kinds.length], new T.Vector3(cx + Math.cos(a) * .24, y, .1 + Math.sin(a) * .24).applyMatrix4(g.matrixWorld), w, .085, set.colors[(k + i) % 5]); } }
      for (let q = 0; q < 17; q++) { const x = -cx + .15 + q * (SIDE - .3) / 16, edge = Math.abs(x) / cx, n = 2 + (r() * 4 | 0) + (edge > .7 ? 7 * r() + 4 | 0 : 0); for (let k = 0; k < n; k++) for (const s of [-1, 1]) put(leaves, x + s * .05 + Math.sin(k + q) * .03, 5.75 - k * .11, .28 + r() * .06, [.08, .02, .05], r(), r() * 6, s * .7); }
    }
    if (D.hang === 'icicle') { for (let q = 0; q < 30; q++) { const h = .15 + r() * r() * .75, x = -cx + .1 + q * (SIDE - .2) / 29; put(ice, x, 5.76 - h / 2, .2, [.045, h, .045], Math.PI, r(), 0); } for (let q = 0; q < 5; q++) { const h = .25 + r() * .55; put(ice, cx + (r() - .5) * .7, h / 2, .5 + r() * .2, [.13, h, .13], (r() - .5) * .4, r(), (r() - .5) * .5); } }
    if (D.hang === 'lantern' || D.hang === 'globe') { const y = D.hang === 'globe' ? 3.7 : 4.3, z = .62; add(g, new T.CylinderGeometry(.012, .012, D.hang === 'globe' ? .5 : 1.4, 6), gold, cx, y + (D.hang === 'globe' ? -.3 : .8), z - .0); const glow = new T.MeshBasicMaterial({ color: '#ffe2a4', toneMapped: false });
      if (D.hang === 'globe') { const arm = add(g, new T.CylinderGeometry(.02, .02, .5, 8), gold, cx, y - .5, .38); arm.rotation.x = Math.PI / 2; add(g, new T.SphereGeometry(.15, 20, 16), glow, cx, y, z, false); add(g, new T.CylinderGeometry(.1, .06, .08, 16), gold, cx, y - .15, z); }
      else { const s = add(g, new T.OctahedronGeometry(.17), glow, cx, y, z, false); s.scale.y = 1.5; for (const e of [-1, 1]) add(g, new T.ConeGeometry(.12, .12, 8), gold, cx, y + e * .27, z).rotation.x = e < 0 ? Math.PI : 0; }
      const halo = new T.Sprite(haloM); halo.scale.setScalar(1.5); halo.position.set(cx, y, z); g.add(halo); }
  }
  const flameM = new T.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tex(64, 128, c => { const g = c.createRadialGradient(32, 88, 2, 32, 80, 46); g.addColorStop(0, '#fffbe6'); g.addColorStop(.35, '#ffd873'); g.addColorStop(.7, 'rgba(255,140,40,.75)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(32, 4); c.bezierCurveTo(38, 44, 56, 66, 50, 96); c.bezierCurveTo(46, 122, 18, 122, 14, 96); c.bezierCurveTo(8, 66, 28, 44, 32, 4); c.fill(); }) });
  const haloM = new T.SpriteMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,205,120,.5)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }) });
  const orbM = mat(D.orb, { roughness: .15, metalness: .1, emissive: D.orbGlow || '#000', flatShading: !!D.crystal, map: D.globe ? tex(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a2b'; for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (.25 + r() * .5); c.beginPath(); for (let k = 0; k < 12; k++) c.lineTo(x + Math.cos(k * .52) * (18 + r() * 40), y + Math.sin(k * .52) * (12 + r() * 28)); c.fill(); } c.strokeStyle = 'rgba(80,40,15,.4)'; for (let k = 0; k <= 12; k++) { c.beginPath(); c.moveTo(k * w / 12, 0); c.lineTo(k * w / 12, h); c.moveTo(0, k * h / 12); c.lineTo(w, k * h / 12); c.stroke(); } }) : null });

  const drapes = [], drapeM = new T.MeshStandardMaterial({ color: D.trim, side: T.DoubleSide, transparent: true, opacity: .62, roughness: .9, depthWrite: false });
  function curtains(g) { for (const sd of [-1, 1]) { const p = new T.PlaneGeometry(.62, 3.5, 26, 12), o = add(g, p, D.arch === 'flat' ? drapeM : drapeM, sd * 1.04, 2.28, -.5); o.castShadow = false; o.renderOrder = 2; drapes.push([o, sd, p.attributes.position.array.slice()]); } }
  function blow(t) { for (const [o, sd, b] of drapes) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], k = (1.75 - y) / 3.5, u = (x * sd + .31) / .62; a.setXYZ(i, x - sd * (1 - u) * k * (.06 + .1 * Math.sin(t * .8 + sd)), y, Math.sin(x * 62) * .028 + k * k * (Math.sin(t * 1.1 + x * 5 + sd) * .07 + .07)); } a.needsUpdate = true; o.geometry.computeVertexNormals(); } }

  // Стороны зала
  const halls = [1, 2, 3, 5, 6, 7];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, g = new T.Group(); g.position.set(Math.sin(a) * A, 0, -Math.cos(a) * A); g.rotation.y = -a; scene.add(g);
    walls.push(add(g, wallG, white)); add(g, ringG, trim); add(g, new T.BoxGeometry(SIDE, .4, .1), trim, 0, .2, .04);
    // колонна на углу
    const cx = SIDE / 2, cz = .1; add(g, new T.CylinderGeometry(D.col === 4 ? .24 : .17, D.col === 4 ? .24 : .2, 5, D.col), trim, cx, 2.9, cz).rotation.y = D.col === 4 ? Math.PI / 4 - Math.PI / 8 : 0; add(g, new T.BoxGeometry(.56, .4, .56), trim, cx, .2, cz); add(g, new T.CylinderGeometry(.3, .18, .3, D.col), gold, cx, 5.5, cz); add(g, new T.BoxGeometry(.62, .14, .62), trim, cx, 5.72, cz);
    add(g, new T.BoxGeometry(SIDE + .3, .26, .4), trim, 0, 5.92, 0); add(g, new T.BoxGeometry(SIDE + .3, .05, .46), gold, 0, 5.77, 0);
    hang(g, i);
    const hi = halls.indexOf(i);
    if (hi < 0) { // окно
      for (const x of [-.45, .45]) add(g, new T.BoxGeometry(.05, 4.4, .06), trim, x, 2.6, -.25);
      for (const y of [1.5, 2.6, SPR]) add(g, new T.BoxGeometry(2 * HW, .05, .06), trim, 0, y, -.25);
      add(g, new T.BoxGeometry(2 * HW + .4, .1, .75), trim, 0, .46, -.05); bouquet(g, -1.02, .51, .02, 1.35, 13); bouquet(g, 1.04, .51, .02, 1.2, 12); bouquet(g, -1.72, 0, .72, 2.5, 26, .2, .078); bouquet(g, 1.72, 0, .72, 2.5, 26, .2, .078); bouquet(g, 0, .51, .16, 2.3, 13, .235, .128, LILIES); garland(g, i); curtains(g); continue;
    }
    add(g, backG, wine, 0, 0, -.7).castShadow = false;
    for (const y of [.48, 1.55, 2.62, 3.68]) { add(g, new T.BoxGeometry(2 * HW, .06, .7), trim, 0, y, -.34); add(g, new T.BoxGeometry(2 * HW, .02, .02), gold, 0, y, .015); }
    const name = add(g, new T.PlaneGeometry(2.3, .72), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(1024, 320, (c, w, h) => { c.fillStyle = D.label; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 150px ${HEAD()}`; c.fillText(HALLS[base + hi].name, w / 2, h / 2); }) }), 0, 4.22, -.6, false);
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
      if (kind === 0) bouquet(g, ox, y, -.3, .95, 9, .15, .085);
      else if (kind === 1) { add(g, new T.TorusGeometry(.13, .025, 10, 28), gold, ox, y + .03, -.3).rotation.x = Math.PI / 2; add(g, D.crystal ? new T.IcosahedronGeometry(.21) : new T.SphereGeometry(.2, 32, 24), orbM, ox, y + .22, -.3); }
      else if (D.prop === 'crystal') for (let k = 0; k < 5; k++) { const h = [.55, .36, .3, .22, .18][k], q = add(g, new T.CylinderGeometry(0, .07, h, 6), orbM, ox + [0, .13, -.13, .22, -.2][k], y + h / 2 + .02, -.3 + [0, .06, .04, 0, .08][k]); q.rotation.z = [0, -.25, .28, -.5, .45][k]; }
      else if (D.prop === 'pot') { add(g, new T.CylinderGeometry(.16, .11, .24, 20), vaseM, ox, y + .13, -.3); add(g, new T.CylinderGeometry(.18, .18, .06, 20), vaseM, ox, y + .24, -.3); for (let k = 0; k < 22; k++) { const a = k * 2.4, q = add(g, leafG, leaf, ox + Math.cos(a) * .07, y + .36 + k * .006, -.3 + Math.sin(a) * .07); q.rotation.set(0, -a, 1.35 - k * .012 - (k % 3) * .35); } }
      else for (let k = 0; k < 3; k++) { const h = [.42, .28, .2][k], px = ox + [-.02, .17, -.18][k], pz = [-.38, -.24, -.22][k]; add(g, new T.CylinderGeometry(.055, .06, h, 16), vaseM, px, y + h / 2 + .02, pz); add(g, new T.CylinderGeometry(.09, .09, .02, 20), gold, px, y + .01, pz); const f = new T.Sprite(flameM); f.position.set(px, y + h + .085, pz); f.scale.set(.09, .17, 1); g.add(f); flames.push(f); const hl = new T.Sprite(haloM); hl.scale.setScalar(.6); hl.position.set(px, y + h + .08, pz + .03); g.add(hl); flames.push(hl); add(g, new T.CylinderGeometry(.003, .003, .035, 5), gold, px, y + h + .03, pz, false); }
    }
  }
  // Купол
  const prof = [], RR = 5.7; for (let k = 0; k <= 24; k++) { const a = k / 24 * 1.36; prof.push(new T.Vector2(Math.cos(a) * RR, 6 + Math.sin(a) * 3.6)); }
  if (D.dome) add(scene, new T.LatheGeometry(prof, 48), mat(D.dome, { side: T.DoubleSide }));
  const curve = new T.CatmullRomCurve3(prof.map(p => new T.Vector3(p.x - .04, p.y - .03, 0))), ribG = new T.TubeGeometry(curve, 24, .05, 6);
  for (let k = 0; k < 16; k++) add(scene, ribG, trim, 0, 0, 0, false).rotation.y = k * Math.PI / 8 + Math.PI / 16;
  for (const k of [6, 12, 18, 24]) { const q = add(scene, new T.TorusGeometry(prof[k].x - .04, k === 24 ? .1 : .045, 8, 64), k === 24 ? gold : trim, 0, prof[k].y - .03, 0, false); q.rotation.x = Math.PI / 2; }

  const petalCount = garden.flush(scene);
  // Бабочки
  const wing = tex(128, 128, c => { const g = c.createRadialGradient(10, 70, 4, 30, 60, 110); g.addColorStop(0, '#3a1420'); g.addColorStop(.25, set.colors[2]); g.addColorStop(.75, set.colors[0]); g.addColorStop(1, '#fff'); c.fillStyle = g; c.strokeStyle = '#2a1018'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, 66); c.bezierCurveTo(20, 0, 100, -6, 122, 22); c.bezierCurveTo(126, 54, 80, 68, 60, 68); c.bezierCurveTo(110, 76, 96, 126, 64, 122); c.bezierCurveTo(30, 116, 12, 90, 4, 66); c.fill(); c.stroke(); c.lineWidth = 1.4; for (const [x, y] of [[110, 22], [88, 12], [112, 44], [92, 96], [66, 116]]) { c.beginPath(); c.moveTo(6, 66); c.quadraticCurveTo(40, y, x, y); c.stroke(); } c.fillStyle = '#fff'; for (const [x, y] of [[106, 18], [116, 34], [96, 106], [74, 114]]) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } });
  const wingG = new T.PlaneGeometry(.11, .11).translate(.055, 0, 0).rotateX(-Math.PI / 2), wingM = new T.MeshStandardMaterial({ map: wing, transparent: true, alphaTest: .3, side: T.DoubleSide, roughness: .7 }), flies = [];
  if (!calm) for (let i = 0; i < 9; i++) { const b = new T.Group(), a = new T.Mesh(wingG, wingM), c = new T.Mesh(wingG, wingM), body = new T.Mesh(new T.CapsuleGeometry(.005, .05, 3, 6), new T.MeshStandardMaterial({ color: '#24120f' })); body.rotation.x = Math.PI / 2; const R2 = new T.Group(); R2.scale.x = -1; R2.add(c); b.add(a, R2, body); scene.add(b); flies.push([b, a, c, r() * 100, .8 + r() * .5]); }
  const flyAt = (t, s, o) => o.set(Math.sin(t * .23 + s) * 2.6 + Math.sin(t * .61 + s * 2) * .7, 2 + Math.sin(t * .37 + s * 3) * .9 + Math.sin(t * 1.9 + s) * .07, Math.cos(t * .19 + s * 1.3) * 2.4 + Math.cos(t * .53 + s) * .8);
  // Пылинки в луче света
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: LOW ? 300 : 900 }, (_, i) => i % 3 === 1 ? r() * 4.6 : (r() - .5) * 6), 3)), new T.PointsMaterial({ color: '#fff3dc', size: .012, transparent: true, opacity: .55, depthWrite: false })); scene.add(dust);
  for (const [L, G, M] of [[leaves, new T.SphereGeometry(1, 7, 5), leaf], [ice, new T.ConeGeometry(1, 1, 6), orbM]]) if (L.length) { const q = new T.InstancedMesh(G, M, L.length); L.forEach((m, i) => q.setMatrixAt(i, m)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; scene.add(q); }
  // Летящие лепестки, снег, светлячки
  const [FM, FC, FN, FS] = D.fly, N = calm ? 0 : FN, fly = new T.InstancedMesh(new T.SphereGeometry(.045, 6, 4, 0, 1.6, .6, 1.3), FM === 'float' ? new T.MeshBasicMaterial({ color: FC, side: T.DoubleSide }) : mat(FC, { side: T.DoubleSide }), Math.max(N, 1)); fly.frustumCulled = false; if (N) scene.add(fly);
  const fp = Array.from({ length: N }, () => [(r() - .5) * 8, r() * 8, (r() - .5) * 8, r() * 6, .15 + r() * .2]);
  // Лучи из окна
  const ray = tex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,238,220,.5)'); g.addColorStop(1, 'rgba(255,238,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  for (const x of [-.9, 0, .9]) { const p = add(scene, new T.PlaneGeometry(.75, 5.6), new T.MeshBasicMaterial({ map: ray, transparent: true, opacity: D.ray, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), x + .45, 2.5, -3.1, false); p.rotation.set(-.98, 0, .1); }

  // Камера
  const view = { yaw: 0, pitch: 0, z: 0, q: 0 }, goal = { yaw: 0, pitch: 0, z: 0, q: 0 }; let zNear = 1.2, W = 1, H = 1, tan = 1, TOP = 0;
  const FAR = -3.5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function size() { TOP = document.querySelector('header').offsetHeight; W = innerWidth; H = Math.max(120, innerHeight - TOP - document.querySelector('nav').offsetHeight); cv.style.top = TOP + 'px'; document.documentElement.style.setProperty('--top', TOP + 'px'); cv.style.height = H + 'px'; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); tan = Math.tan(cam.fov * Math.PI / 360); zNear = clamp(A - Math.max(5, 2.95 / (2 * tan * cam.aspect)), FAR, 1.2); }
  size(); goal.z = view.z = FAR; addEventListener('resize', () => { size(); dirty = true; }, on);
  if (keep) { Object.assign(view, keep); Object.assign(goal, keep); view.q = goal.q = 0; }
  $('halls').innerHTML = `<button data-h="-1">Весь зал</button>` + HALLS.slice(base, base + 6).map((h, i) => `<button data-h="${i}">${h.name}</button>`).join('');
  function face(h, now) { const a = h < 0 ? 0 : halls[h] * Math.PI / 4; goal.yaw = a + Math.round((goal.yaw - a) / 6.2831853) * 6.2831853; goal.pitch = 0; goal.q = 0; goal.z = h < 0 ? FAR : zNear; mark(); }
  $('halls').onclick = e => { const t = e.target.closest('[data-h]'); if (t && !R.b) { face(+t.dataset.h); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } };
  let cur = null;
  function mark() { const s = ((Math.round(goal.yaw / (Math.PI / 4)) % 8) + 8) % 8, wideView = goal.z <= FAR + .05 && s === 0 && !goal.q, h = wideView ? -1 : halls.indexOf(s); document.body.classList.toggle('near', !wideView);
    if (h === cur) return; cur = h; $('halls').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === h && (h >= 0 || wideView))); }
  if (!keep && W / H < .8) face(0); // на телефоне зал сразу поворачивается к книгам
  mark();

  // Управление
  const ptr = new Map(); let moved = 0, pinch = 0, hover = null; const ray3 = new T.Raycaster(), v2 = new T.Vector2();
  // Цветы можно вынимать из букетов: они собираются в руке
  const NAMES = { redlily: 'красную лилию', whitelily: 'белую лилию', rose: 'розу', peony: 'пион', tulip: 'тюльпан', lily: 'лилию', gerbera: 'герберу', orchid: 'орхидею', hydrangea: 'гортензию' }, MAX = 15, hand = new T.Group(), moves = []; cam.add(hand); const glow = new T.PointLight('#fff1e4', .55, 1.5, 1.6); glow.position.set(.1, .12, -.45); cam.add(glow);
  const sph = new T.Sphere(), hp = new T.Vector3();
  function aimed(e, far) { // ближайший цветок под курсором, если его не закрывает стена или книга
    v2.set(e.clientX / W * 2 - 1, 1 - (e.clientY - TOP) / H * 2); ray3.setFromCamera(v2, cam); let best = null, bd = far;
    for (const b of garden.blooms) if (!b.taken) { sph.center.copy(b.p); sph.radius = b.s * 1.05; if (!ray3.ray.intersectSphere(sph, hp)) continue; const d = ray3.ray.origin.distanceTo(b.p); if (d < bd) { bd = d; best = b; } }
    if (best) { const w = ray3.intersectObjects(walls, false)[0]; if (w && w.distance < bd - .15) return null; } return best; }
  function slot(i) { // место цветка в букете
    const s = .052, d = .95, a = i * 2.4, t = Math.sqrt(i / MAX) * .62, y = tan * d, x = tan * cam.aspect * d, dir = new T.Vector3(Math.cos(a) * t, 1, Math.sin(a) * t * .7 + .28).normalize();
    return { p: new T.Vector3(x * (cam.aspect < .8 ? .52 : .66), -y * (cam.aspect < .8 ? .8 : .9), -d).addScaledVector(dir, .2 - t * .03), q: new T.Quaternion().setFromUnitVectors(Yup, dir), s }; }
  function chip() { $('hand').hidden = !HAND.length; $('hcount').textContent = HAND.length >= MAX ? `Букет полный: ${MAX}` : `В букете: ${HAND.length}`; }
  function hold(f) { f.g = garden.single(f.kind, f.c); hand.add(f.g); }
  const setAt = (g, a) => { g.position.copy(a.p); g.quaternion.copy(a.q); g.scale.setScalar(a.s); };
  const local = b => { cam.updateMatrixWorld(); return { p: cam.worldToLocal(b.p.clone()), q: cam.getWorldQuaternion(new T.Quaternion()).invert().multiply(b.q), s: b.s }; };
  function takeFlower(b) { if (HAND.length >= MAX) { $('tip').textContent = 'Букет полный. Верните цветы, чтобы собрать новый'; $('tip').classList.add('on'); return; }
    const f = { kind: b.kind, c: b.c, home: b }; hold(f); garden.show(b, false); HAND.push(f); const a = local(b); setAt(f.g, a); moves.push({ f, a, i: HAND.length - 1, t0: performance.now(), back: false }); Music.chime(HAND.length); chip(); gl.shadowMap.needsUpdate = true; }
  function drop(f) { hand.remove(f.g); f.g.traverse(o => o.isInstancedMesh && o.dispose()); if (f.home) { garden.show(f.home, true); gl.shadowMap.needsUpdate = true; } }
  $('hback').onclick = () => { moves.length = 0; HAND.splice(0).forEach((f, i) => f.home ? moves.push({ f, a: { p: f.g.position.clone(), q: f.g.quaternion.clone(), s: f.g.scale.x }, t0: performance.now() + i * 60, back: true }) : drop(f)); chip(); $('mus').focus({ preventScroll: true }); };
  function fly2() { const now = performance.now(); for (let i = moves.length; i--;) { const m = moves[i], u = clamp(calm ? 1 : (now - m.t0) / 1100, 0, 1), k = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, z = m.back ? local(m.f.home) : slot(m.i), g = m.f.g;
      g.position.lerpVectors(m.a.p, z.p, k); g.position.y += Math.sin(k * Math.PI) * .12; g.quaternion.slerpQuaternions(m.a.q, z.q, k); g.scale.setScalar(m.a.s + (z.s - m.a.s) * k); if (u === 1) { moves.splice(i, 1); if (m.back) drop(m.f); } } }
  for (const f of HAND) { f.home = null; hold(f); }
  const settle = () => HAND.forEach((f, i) => { if (!moves.some(m => m.f === f)) setAt(f.g, slot(i)); }); settle(); chip(); addEventListener('resize', settle, on);
  function pick(e) { v2.set(e.clientX / W * 2 - 1, 1 - (e.clientY - TOP) / H * 2); ray3.setFromCamera(v2, cam); const h = ray3.intersectObjects(covers, false)[0]; pick.d = h ? h.distance : 60; return h?.object.userData.g || null; }
  let hf = null; function hoverFlower(f) { if (f === hf) return; hf = f; if (f) { setHover(null); $('tip').textContent = 'Взять ' + NAMES[f.kind]; } if (f || !hover) { $('tip').classList.toggle('on', !!f); cv.classList.toggle('on', !!f); } }
  // Приближение: камера подлетает к точке под курсором или между пальцами. q = 0 — обычный вид, 1 — вплотную
  const CLOSE = .26, F = new T.Vector3(), G = new T.Vector3(), B0 = new T.Vector3(), look = new T.Vector3(), hit = new T.Vector3(), side = new T.Vector3();
  const rim = Array.from({ length: 8 }, (_, i) => [Math.sin(i * Math.PI / 4), -Math.cos(i * Math.PI / 4)]);
  function inside(p, a) { for (const [x, z] of rim) { const o = p.x * x + p.z * z - a; if (o > 0) { p.x -= x * o; p.z -= z * o; } } p.y = clamp(p.y, .12, 6.2); return p; }
  function spot(x, y, max = 99) { // что видно в этой точке экрана: цветок, книга, стена или пол
    const e = { clientX: x, clientY: y }; pick(e); let d = pick.d; const f = aimed(e, d), { origin: o, direction: n } = ray3.ray;
    if (f) d = o.distanceTo(f.p) - f.s; for (const [a, b] of rim) { const k = n.x * a + n.z * b; if (k > 1e-4) d = Math.min(d, (A - o.x * a - o.z * b) / k); } if (n.y < 0) d = Math.min(d, -o.y / n.y); if (n.y > 0) d = Math.min(d, (6.4 - o.y) / n.y);
    return hit.copy(o).addScaledVector(n, clamp(d, .05, max)); }
  const reach = q => { const D0 = Math.max(CLOSE * 1.2, G.distanceTo(B0)); return D0 * (CLOSE / D0) ** q; };
  function zoom(f, x = W / 2, y = TOP + H / 2) { // f > 1 — ближе
    if (R.b || R.busy || flight) return;
    if (f < 1 && !goal.q) { goal.z = clamp(goal.z + Math.log(f) * 3, FAR, 2.6); mark(); return; }
    if (!goal.q && view.q < .02) { spot(W / 2, TOP + H / 2); G.copy(hit); F.copy(hit); }
    const d = reach(goal.q), D0 = Math.max(CLOSE * 1.2, G.distanceTo(B0)), n = clamp(d / f, CLOSE, D0); if (f > 1) G.lerp(spot(x, y, d * 1.25), 1 - n / d); inside(G, A + .3);
    const D1 = Math.max(CLOSE * 1.2, G.distanceTo(B0)); goal.q = clamp(Math.log(D1 / n) / Math.log(D1 / CLOSE), 0, 1); if (f < 1 && goal.q < .05) goal.q = 0; hoverFlower(null); setHover(null); mark(); }
  function pan(dx, dy) { const k = 2 * tan * reach(goal.q) / H; G.addScaledVector(side.setFromMatrixColumn(cam.matrixWorld, 0), -dx * k).addScaledVector(side.setFromMatrixColumn(cam.matrixWorld, 1), dy * k); inside(G, A + .3); }
  $('zin').onclick = () => zoom(1.7); $('zout').onclick = () => zoom(1 / 1.7);
  function setHover(g) { if (g === hover) return; hover = g; cv.classList.toggle('on', !!g); $('tip').classList.toggle('on', !!g); if (g) $('tip').textContent = g.userData.b.title; }
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!ptr.size) moved = 0; ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; }, on);
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && !R.b) { const g = pick(e), f = aimed(e, pick.d); if (f) hoverFlower(f); else { hoverFlower(null); setHover(g); } } return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (R.b) return;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { zoom((d / pinch) ** 1.25, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (goal.q) pan(dx / 2, dy / 2); } pinch = d; return; }
    if (moved > 7) { cv.classList.add('drag'); setHover(null); hoverFlower(null); if (goal.q) { pan(dx, dy); return; } goal.yaw -= dx / H * 1.7; goal.pitch = clamp(goal.pitch + dy / H * 1.2, -.45, .75); mark(); } }, on);
  const up = e => { const had = ptr.delete(e.pointerId); cv.classList.remove('drag'); if (had && e.type === 'pointerup' && moved < 8 && !ptr.size && !R.b) { const g = pick(e), f = aimed(e, pick.d); if (f && !R.busy) { hoverFlower(null); takeFlower(f); } else if (g) { hoverFlower(null); openBook(g.userData.b); } } };
  cv.addEventListener('pointerup', up, on); cv.addEventListener('pointercancel', up, on); cv.addEventListener('pointerleave', () => { hoverFlower(null); setHover(null); }, on);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaMode ? e.deltaY * 30 : e.deltaY, -160, 160) * (e.ctrlKey ? .012 : .0028)), e.clientX, e.clientY); }, { passive: false, ...on });
  addEventListener('keydown', e => { if (R.b || $('cat').open) return; if (e.key === '+' || e.key === '=') zoom(1.5); if (e.key === '-') zoom(1 / 1.5); const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { goal.q = 0; goal.yaw = (Math.round(goal.yaw / (Math.PI / 4)) + d) * Math.PI / 4; if (goal.z <= FAR + .05) goal.z = zNear; mark(); } }, on);

  // Полёт книги
  let flight = null; const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  function flyTo(g, path, ms) { return new Promise(done => { flight = { g, path, ms: calm ? 1 : ms, t0: performance.now(), done }; }); }
  const wait = ms => new Promise(q => setTimeout(q, ms));
  from3d = {
    async take(b, canvas) {
      const g = b.mesh, u = g.userData; setHover(null);
      const need = halls[b.hall % 6] * Math.PI / 4, off = Math.abs(Math.atan2(Math.sin(need - view.yaw), Math.cos(need - view.yaw)));
      u.zoom = goal.q; if (goal.q || view.q > .02) { goal.q = 0; await wait(calm ? 50 : 900); }
      if (off > .5) { u.zoom = 0; face(b.hall % 6); await wait(calm ? 50 : 1300); }
      goal.yaw = view.yaw; goal.pitch = view.pitch; goal.z = view.z; view.q = 0;
      u.home = { p: g.parent, pos: g.position.clone() }; u.home.pos.z = u.z0 ?? u.home.pos.z;
      if (!u.cover) { const t = new T.CanvasTexture(canvas); t.colorSpace = T.SRGBColorSpace; u.cover = new T.Mesh(new T.PlaneGeometry(u.D, u.h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); u.cover.rotation.y = Math.PI / 2; u.cover.position.x = u.t / 2 + .002; g.add(u.cover); }
      scene.attach(g); cam.updateMatrixWorld();
      const p0 = g.position.clone(), q0 = g.quaternion.clone(), out = new T.Vector3(0, 0, 1).applyQuaternion(q0), p1 = p0.clone().addScaledVector(out, u.D + .1);
      const d = u.h / (R.h / H * 2 * tan), px = ((R.x + R.w / 2) / W * 2 - 1) * tan * cam.aspect * d, py = (1 - (R.y - TOP + R.h / 2) / H * 2) * tan * d;
      const p2 = new T.Vector3(px, py, -d - u.t / 2).applyMatrix4(cam.matrixWorld), q2 = cam.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 2));
      u.path = [p0, q0, p1, p2, q2]; await flyTo(g, u.path, 1500); setTimeout(() => { if (R.b === b) paused = true; }, 400);
    },
    async put(b) { const g = b.mesh, u = g.userData, [p0, q0, p1, p2, q2] = u.path; paused = false; await flyTo(g, [p2, q2, p1, p0, q0, true], 1200); u.home.p.attach(g); g.position.copy(u.home.pos); g.rotation.set(0, 0, 0); gl.shadowMap.needsUpdate = true; if (u.zoom) { F.copy(G); goal.q = u.zoom; mark(); } }
  };

  // Комната отражается сама в себе: снимаем её один раз и освещаем этим снимком
  function bakeEnv() { const pm = new T.PMREMGenerator(gl), y = 2.2; mir.k.value = 0; scene.position.y = -y; scene.updateMatrixWorld(true); const rt = pm.fromScene(scene, .02, .1, 100); scene.position.y = 0; scene.updateMatrixWorld(true); scene.environment = rt.texture; mir.env = rt; pm.dispose(); mir.k.value = mir.on ? 1 : 0; gl.shadowMap.needsUpdate = true; }
  if (!calm && !keep) { view.pitch = .62; view.z = FAR - .6; }
  let slow = 0, seen = 0, born = 0; const pos = new T.Vector3(), nxt = new T.Vector3();
  let paused = false, dirty = true, last = 0; const o3 = new T.Object3D();
  gl.shadowMap.needsUpdate = true; blow(0); bakeEnv();
  function frame(t) {
    if (dead) return; requestAnimationFrame(frame); if (paused && !dirty) return; dirty = false; const dt = Math.min(.05, (t - last) / 1000); last = t;
    born ||= t; const k = calm ? 1 : 1 - Math.exp(-dt * (keep || t - born > 3200 ? 4.5 : 1.3)), T1 = t / 1000; for (const q in view) view[q] += (goal[q] - view[q]) * k;
    const s = Math.sin(view.yaw), c = -Math.cos(view.yaw); cam.position.set(s * view.z, 2.2, c * view.z); cam.lookAt(cam.position.x + s, 2.2 + Math.tan(view.pitch) - (view.z < 0 ? 0 : .03), cam.position.z + c);
    B0.copy(cam.position); let sw = 1;
    if (view.q > .0005) { F.lerp(G, k); const D0 = Math.max(CLOSE * 1.2, F.distanceTo(B0)), d = D0 * (CLOSE / D0) ** view.q; cam.getWorldDirection(look); sw = d / D0;
      cam.position.copy(F).addScaledVector(side.copy(B0).sub(F).normalize(), d); inside(cam.position, A - .16); look.multiplyScalar(d).add(cam.position).lerp(F, clamp(view.q * 4, 0, 1)); cam.lookAt(look); }
    hand.position.y = -.32 * clamp(view.q * 1.6, 0, 1);
    if (!calm && !R.busy && !flight) { cam.position.x += Math.sin(T1 * .35) * .035 * sw; cam.position.y += Math.sin(T1 * .5) * .02 * sw; }
    if (hover !== null || homes.length) { if (hover && !homes.includes(hover)) homes.push(hover); for (let i = homes.length; i--;) { const g = homes[i]; if (g.parent === scene) { homes.splice(i, 1); continue; } g.userData.z0 ??= g.position.z; const to = g.userData.z0 + (g === hover ? .14 : 0); g.position.z += (to - g.position.z) * Math.min(1, dt * 12); if (g !== hover && Math.abs(to - g.position.z) < .001) { g.position.z = to; homes.splice(i, 1); } } }
    if (flight) { const f = flight, u = Math.min(1, (performance.now() - f.t0) / f.ms), [a, qa, m, b, qb, back] = f.path, x = ease(u), cut = back ? .68 : .32;
      if (x < cut) { const y = x / cut; f.g.position.lerpVectors(a, m, y); back ? f.g.quaternion.slerpQuaternions(qa, qb, y) : f.g.quaternion.copy(qa); }
      else { const y = (x - cut) / (1 - cut); f.g.position.lerpVectors(m, b, y); back ? f.g.quaternion.copy(qb) : f.g.quaternion.slerpQuaternions(qa, qb, y); }
      if (u === 1) { flight = null; f.done(); } }
    for (let i = 0; i < N; i++) { const p = fp[i], w = t / 1000 + p[3]; p[1] -= FM === 'float' ? Math.sin(w * .8) * .12 * dt : p[4] * dt; if (p[1] < 0) p[1] = 8; o3.position.set(p[0] + Math.sin(w * .7) * .4, p[1], p[2] + Math.cos(w * .5) * .4); o3.rotation.set(w, w * .7, w * .4); o3.scale.setScalar(FS); o3.updateMatrix(); fly.setMatrixAt(i, o3.matrix); } if (N) fly.instanceMatrix.needsUpdate = true;
    if (!calm) { wind.value = T1; sky.rotation.y = T1 * .0012; blow(T1); dust.rotation.y = T1 * .02; dust.position.y = Math.sin(T1 * .2) * .12;
      flames.forEach((f, i) => { const q = 1 + Math.sin(T1 * 11 + i * 2) * .07 + Math.sin(T1 * 23 + i * 5) * .05; if (f.material === flameM) { f.scale.set(.09 / q, .17 * q, 1); } else f.scale.setScalar(.6 * q); });
      lamp.intensity = D.lamp[1] * (1 + Math.sin(T1 * 7) * .02 + Math.sin(T1 * 13.7) * .02);
      for (const [b, a, c, s, v] of flies) { flyAt(T1 * v, s, pos); flyAt(T1 * v + .08, s, nxt); b.position.copy(pos); b.lookAt(nxt); const w = Math.sin(T1 * 17 * v + s) * .95 + .25; a.rotation.z = w; c.rotation.z = w; } }
    fly2(); if (!calm) hand.rotation.z = Math.sin(T1 * .9) * .006;
    if (mir.on) { cam.updateMatrixWorld(); hand.visible = false; mirror(); hand.visible = true; }
    gl.render(scene, cam);
    // Слабое устройство: сначала убираем отражение, потом снижаем чёткость
    if (!window.KEEPQ && t - born > 4000 && !flight) { seen++; if (dt >= .034) slow++; if (seen === 50) { if (slow > 25) { if (mir.on) { mir.on = false; mir.k.value = 0; } else if (gl.getPixelRatio() > 1) { gl.setPixelRatio(Math.max(1, gl.getPixelRatio() - .5)); size(); } } seen = slow = 0; } }
  }
  requestAnimationFrame(frame);
  return () => { dead = true; off.abort(); setHover(null); // освобождаем память перед новым залом
    scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.bumpMap?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); sun.shadow.map?.dispose(); mir.rt.dispose(); mir.env?.dispose(); return { ...goal }; };
  }
})();
