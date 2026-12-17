// ---------- 3D view: every board placed on the building (three.js r147 + OrbitControls)
// Plan coords: X from grid A (east-ward on the drawings), Y from grid 1 (north-ward), H up from FFL. mm.
// World (three.js, metres): x = X, y = H, z = Y.
// Shared geometry: where each face sits on the building, and the plain masses around it.
// Used by the 3D view and by the small wireframe beside each drawing sheet.
const GEOM = (() => {
  const C = 3367 / RAKE_MAIN, SN = 2824 / RAKE_MAIN, CG = 3000 / RAKE_GAR, SG = 2517 / RAKE_GAR;
  const N = (Z) => ({ o: [0, Z, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, 1, 0] });
  const E = (Xe) => ({ o: [Xe, 20709, 0], u: [0, -1, 0], v: [0, 0, 1], n: [1, 0, 0] });
  const S_ = (Ys) => ({ o: [18705, Ys, 0], u: [-1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] });
  const W = (Xw) => ({ o: [Xw, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [-1, 0, 0] });
  const PLACE = {
    N1: N(18985), N2: N(18985), N3: N(20923), N4: N(20923 - 4241), // N4 is the pier at the back of the office porch
    E1: E(18911), E2: E(18911), S1: S_(-466),
    W1: W(-208), W2: W(3921), W3: W(61),
    C1: N(6272), C2: { o: [6877, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [1, 0, 0] }, C3: { o: [0, 11578, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] },
    H1: N(6272), H5: { o: [0, 6272, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] }, H2: { o: [0, 12985, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] },
    H3: { o: [8927, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [1, 0, 0] },
    H4: { o: [12177, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [-1, 0, 0] },
    R1: { o: [0, -466, 2601], u: [1, 0, 0], v: [0, C, SN], n: [0, -SN, C] },
    R2: { o: [0, 6272, 2601], u: [1, 0, 0], v: [0, -C, SN], n: [0, SN, C] },
    R3: { o: [18911, 0, 2604], u: [0, 1, 0], v: [-C, 0, SN], n: [SN, 0, C] },
    R4: { o: [12177, 0, 2604], u: [0, 1, 0], v: [C, 0, SN], n: [-SN, 0, C] },
    R5: { o: [0, 18985, 2604], u: [1, 0, 0], v: [0, -CG, SG], n: [0, SG, CG] },
    R6: { o: [0, 12985, 2604], u: [1, 0, 0], v: [0, CG, SG], n: [0, -SG, CG] },
  };
  // eave or wall planes that soffits and jambs hang off; inward = -n
  const BASES = { S: S_(-466), Nsw: N(6272), E: E(18911), Ng: N(18985), Nn: N(20923), Ew: { o: [12177, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [-1, 0, 0] },
    Wl: W(3921), Cn: { o: [0, 11578, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] } };
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  for (const f of (typeof MODEL !== "undefined" ? MODEL : [])) {
    if (!f.place || PLACE[f.id]) continue;
    const b = BASES[f.place.base], inw = b.n.map(v => -v);
    if (f.kind === "soffit") PLACE[f.id] = { o: add([b.o[0], b.o[1], f.place.h], inw, f.place.d0 || 0), u: b.u, v: inw, n: [0, 0, -1] };
    else if (f.place.par) PLACE[f.id] = { o: add(add(b.o, b.u, f.place.x - f.x0), inw, f.place.d0), u: b.u, v: [0, 0, 1], n: f.place.par > 0 ? b.n : inw };
    else { const p0 = add(add(b.o, b.u, f.place.x), inw, f.place.d0); PLACE[f.id] = { o: add(p0, inw, -f.x0), u: inw, v: [0, 0, 1], n: b.u.map(v => v * f.place.side) }; }
  }
  // wing = gabled block (ridge along 'x' or 'y'); box = flat-topped block. [kind, X0, X1, Y0, Y1, eave/h0, ridge/h1, axis]
  const MASSES = [
    ['wing', -208, 18911, -466, 6272, 2601, 5425, 'x'],    // south wing
    ['wing', 12177, 18911, 6272, 20923, 2604, 5425, 'y'],  // east wing
    ['wing', 61, 8927, 12985, 18985, 2604, 5121, 'x'],     // garage
    ['box', 3921, 6877, 6272, 12985, 0, 3288],             // link, north–south leg
    ['box', 3921, 12177, 11578, 15301, 0, 3288],           // link, east–west leg
    ['box', 8927, 12177, 15301, 15864, 3060, 3288],        // entry canopy
  ];
  // face-local (x, y) → plan [X, Y, H] in mm
  const at = (pl, x, y) => [0, 1, 2].map(i => pl.o[i] + pl.u[i] * x + pl.v[i] * y);
  // plan rectangles [X0, X1, Y0, Y1] left open under each soffit (the recesses), cut out of the massing below the eave
  const NOTCHES = [];
  for (const f of (typeof MODEL !== "undefined" ? MODEL : [])) {
    if (f.kind !== "soffit") continue;
    const b = BASES[f.place.base], inw = b.n.map(v => -v);
    for (let i = 0; i + 1 < f.top.length; i++) {
      const [a, d] = f.top[i], [c] = f.top[i + 1], d0 = f.place.d0 || 0; if (c <= a) continue;
      const pts = [[a, d0], [c, d0], [a, d0 + d], [c, d0 + d]].map(([x, t]) => add(add(b.o, b.u, x), inw, t));
      NOTCHES.push([Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1])), f.place.h]);
    }
  }
  return { PLACE, MASSES, NOTCHES, at };
})();

const V3 = (() => {
  if (!window.THREE || !THREE.OrbitControls) return null;
  const { PLACE, MASSES, NOTCHES } = GEOM;
  // face-local (x, y) + outward offset (mm) → world array [x, y, z] in metres
  const P = (pl, x, y, off) => {
    const X = pl.o[0] + pl.u[0] * x + pl.v[0] * y + pl.n[0] * off;
    const Y = pl.o[1] + pl.u[1] * x + pl.v[1] * y + pl.n[1] * off;
    const H = pl.o[2] + pl.u[2] * x + pl.v[2] * y + pl.n[2] * off;
    return [X / 1000, H / 1000, Y / 1000];
  };

  const host = $('v3'), tip = $('v3tip');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
  const target = new THREE.Vector3(9.35, 1.8, 10.2);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.copy(target); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 6; controls.maxDistance = 120;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8178, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(-30, 45, 20); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.25); fill.position.set(30, 20, -25); scene.add(fill);

  // ---- massing (unclad surfaces: courtyard walls, flat roofs, glazing reveals)
  const MASS = new THREE.Color('#c9ccd1');
  const cssColour = (v) => { const el = document.createElement('i'); el.style.color = v; host.appendChild(el); const c = getComputedStyle(el).color; el.remove(); return c; };
  const tris = [];
  const quad = (a, b, c, d) => tris.push(a, b, c, a, c, d);
  const v = (X, Y, H) => [X / 1000, H / 1000, Y / 1000];
  const box = (x0, x1, y0, y1, h0, h1) => {
    const p = (x, y, h) => v(x, y, h);
    quad(p(x0, y0, h1), p(x0, y1, h1), p(x1, y1, h1), p(x1, y0, h1));
    quad(p(x0, y0, h0), p(x1, y0, h0), p(x1, y0, h1), p(x0, y0, h1));
    quad(p(x1, y1, h0), p(x0, y1, h0), p(x0, y1, h1), p(x1, y1, h1));
    quad(p(x0, y1, h0), p(x0, y0, h0), p(x0, y0, h1), p(x0, y1, h1));
    quad(p(x1, y0, h0), p(x1, y1, h0), p(x1, y1, h1), p(x1, y0, h1));
  };
  // gabled block; axis 'x' = ridge runs along X
  // a block with the soffit recesses cut out: split the plan on every notch edge and keep the cells outside them
  const carved = (x0, x1, y0, y1, h0, h1) => {
    // a recess that stops within 25 mm of the block's edge runs out to it (the faces disagree by a few mm in places)
    const snap = (v, lo, hi) => Math.abs(v - lo) < 25 ? lo : Math.abs(v - hi) < 25 ? hi : v;
    const ns = NOTCHES.filter(([a, b, c, d]) => a < x1 && b > x0 && c < y1 && d > y0)
      .map(([a, b, c, d, h]) => [snap(a, x0, x1), snap(b, x0, x1), snap(c, y0, y1), snap(d, y0, y1), h]);
    if (!ns.length) return box(x0, x1, y0, y1, h0, h1);
    const hn = Math.min(h1, ...ns.map(n => n[4])); // recesses stop at the soffit; a flat roof above stays whole
    if (hn < h1 - 1) box(x0, x1, y0, y1, hn, h1);
    h1 = hn;
    const cut = (lo, hi, k) => [...new Set([lo, hi, ...ns.flatMap(n => [n[k], n[k + 1]]).filter(v => v > lo && v < hi)])].sort((p, q) => p - q);
    const xs = cut(x0, x1, 0), ys = cut(y0, y1, 2);
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2;
      if (!ns.some(([a, b, c, d]) => cx > a && cx < b && cy > c && cy < d)) box(xs[i], xs[i + 1], ys[j], ys[j + 1], h0, h1);
    }
  };
  const wing = (x0, x1, y0, y1, eave, ridge, axis) => {
    carved(x0, x1, y0, y1, 0, eave);
    if (axis === 'x') {
      const ym = (y0 + y1) / 2;
      quad(v(x0, y0, eave), v(x1, y0, eave), v(x1, ym, ridge), v(x0, ym, ridge));
      quad(v(x1, y1, eave), v(x0, y1, eave), v(x0, ym, ridge), v(x1, ym, ridge));
      tris.push(v(x0, y1, eave), v(x0, y0, eave), v(x0, ym, ridge), v(x1, y0, eave), v(x1, y1, eave), v(x1, ym, ridge));
    } else {
      const xm = (x0 + x1) / 2;
      quad(v(x1, y0, eave), v(x1, y1, eave), v(xm, y1, ridge), v(xm, y0, ridge));
      quad(v(x0, y1, eave), v(x0, y0, eave), v(xm, y0, ridge), v(xm, y1, ridge));
      tris.push(v(x0, y0, eave), v(x1, y0, eave), v(xm, y0, ridge), v(x1, y1, eave), v(x0, y1, eave), v(xm, y1, ridge));
    }
  };
  for (const [kind, ...a] of MASSES) (kind === "wing" ? wing : carved)(...a);
  const massGeo = new THREE.BufferGeometry();
  massGeo.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  massGeo.computeVertexNormals();
  const massMat = new THREE.MeshLambertMaterial({ color: MASS, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
  scene.add(new THREE.Mesh(massGeo, massMat));
  const groundMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cssColour('var(--ground)')) });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(31, 33), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(target.x, -0.01, target.z); scene.add(ground);
  // keep the ground in step with the light/dark theme
  const retheme = () => { groundMat.color.set(new THREE.Color(cssColour('var(--ground)'))); dirty = true; };
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);

  let boardMesh = null, glassMesh = null, quads = [];
  const hexOf = (len) => { const i = S.set.indexOf(len); return i < 0 ? '#d63b2f' : PALETTE[i % PALETTE.length]; };

  function update(faces, boards) {
    const pos = [], col = [], gpos = [], gcol = [];
    quads = [];
    const GLASS = new THREE.Color('#a9d3ec'), PV = new THREE.Color('#1d2733'), DOOR = new THREE.Color('#8b8680');
    const push = (arrP, arrC, pts, c) => { const [a, b, cc, d] = pts; for (const p of [a, b, cc, a, cc, d]) { arrP.push(...p); arrC.push(c.r, c.g, c.b); } };
    for (const f of faces) {
      const pl = PLACE[f.id]; if (!pl) continue;
      // walls set back behind the eave (f.recess): boards sit deeper there, and the windows in them deeper again
      const rec = (x) => (f.recess || []).find(([a, b]) => x > a && x < b), back = (x) => (rec(x) || [0, 0, 0])[2];
      const topAt = (x) => at(f.top, x), botAt = (x) => at(f.bottom, x, f.step) - (FLUSH_KINDS.has(f.kind) ? 0 : S.base);
      // openings and the PV array
      const holes = [...f.holes.map(h => ({ ...h, c: h.label.startsWith('Garage door') ? DOOR : GLASS })), ...(f.pv ? [{ ...f.pv, c: PV }] : [])];
      for (const h of holes) {
        if (h.label.startsWith('Garage door') && S.garageDoor) continue;
        if (f.pv && h.label === 'PV array' && !S.pvOpening) { // panels sit on top of the boards
          push(gpos, gcol, [P(pl, h.x0, h.y0, 70), P(pl, h.x1, h.y0, 70), P(pl, h.x1, h.y1, 70), P(pl, h.x0, h.y1, 70)], h.c); continue; }
        const y1a = Math.min(h.y1, topAt(h.x0)), y1b = Math.min(h.y1, topAt(h.x1));
        if (h.open) continue; // an open porch, not glazing
        const g = 12 - (rec((h.x0 + h.x1) / 2) || [0, 0, 0, 0])[3];
        push(gpos, gcol, [P(pl, h.x0, h.y0, g), P(pl, h.x1, h.y0, g), P(pl, h.x1, y1b, g), P(pl, h.x0, y1a, g)], h.c);
      }
      for (const b of boards[f.id]) {
        const xa = b.x + 5, xb = b.x + b.w - 5; // a 10 mm shadow gap between boards
        const topMax = Math.max(topAt(b.x), topAt(b.x + b.w), topAt(b.x + b.w / 2));
        const botMin = Math.min(botAt(b.x + 0.5), botAt(b.x + b.w - 0.5), botAt(b.x + b.w / 2));
        for (const p of b.pieces) {
          const isTop = p.y1 >= topMax - 1, isBot = p.y0 <= botMin + 1;
          const ta = isTop ? Math.min(p.y1, topAt(xa)) : p.y1, tb = isTop ? Math.min(p.y1, topAt(xb)) : p.y1;
          const ba = isBot ? Math.max(p.y0, botAt(xa)) : p.y0, bb = isBot ? Math.max(p.y0, botAt(xb)) : p.y0;
          const c = new THREE.Color(p.split ? '#d63b2f' : hexOf(p.stock));
          if (b.i % 2) c.multiplyScalar(0.9);
          if (focus && p.stock !== focus) c.lerp(MASS, 0.82);
          const o = 30 - back(b.x + b.w / 2);
          push(pos, col, [P(pl, xa, ba, o), P(pl, xb, bb, o), P(pl, xb, tb, o), P(pl, xa, ta, o)], c);
          quads.push({ f, b, p });
        }
      }
    }
    // unclad glazing with no clad face around it: the east wing's courtyard wall (D/17)
    if (S.courtyard) { const pl = { o: [12177, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [-1, 0, 0] };
      push(gpos, gcol, [P(pl, 6272, 0, 12), P(pl, 11578, 0, 12), P(pl, 11578, 2601, 12), P(pl, 6272, 2601, 12)], GLASS); }
    // W/02, at the back of its recess off the office porch (faces north, 331 mm behind the pier face)
    { const pl = { o: [0, 20709 - 4364, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, 1, 0] };
      push(gpos, gcol, [P(pl, 18911 - 1470, 23, 12), P(pl, 18911 - 669, 23, 12), P(pl, 18911 - 669, 2604, 12), P(pl, 18911 - 1470, 2604, 12)], GLASS); }
    const mk = (p, c, old) => {
      if (old) { scene.remove(old); old.geometry.dispose(); old.material.dispose(); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
      scene.add(mesh); return mesh;
    };
    boardMesh = mk(pos, col, boardMesh); glassMesh = mk(gpos, gcol, glassMesh);
    $('v3count').textContent = `${fmt(quads.length)} pieces on ${faces.length} faces`;
    dirty = true;
  }

  // ---- views
  const VIEWS = { north: [0, 0.32, 1], east: [1, 0.32, 0], south: [0, 0.32, -1], west: [-1, 0.32, 0], top: [0, 1, 0.0001], corner: [-0.75, 0.55, 0.95], se: [0.9, 0.5, -0.75] };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tween = null;
  function go(name) {
    const d = name === 'top' ? 48 : 42, [x, y, z] = VIEWS[name];
    const to = new THREE.Vector3(x, y, z).normalize().multiplyScalar(d).add(target);
    if (reduce) { camera.position.copy(to); controls.target.copy(target); dirty = true; return; }
    tween = { from: camera.position.clone(), fromT: controls.target.clone(), to, t0: performance.now() };
  }
  const setOn = (name) => document.querySelectorAll('[data-view]').forEach(b => { const on = b.dataset.view === name; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => { go(el.dataset.view); setOn(el.dataset.view); }));
  setOn('corner');
  controls.addEventListener('start', () => { if (!tween) setOn(null); });
  camera.position.copy(new THREE.Vector3(...VIEWS.corner).normalize().multiplyScalar(42).add(target));

  // ---- compass labels
  const LABELS = [['North (front)', 9.35, 23.2], ['East', 21.3, 10.2], ['South (rear)', 9.35, -2.9], ['West', -2.6, 10.2]]
    .map(([t, x, z]) => { const el = document.createElement('div'); el.className = 'v3lab'; el.textContent = t; host.appendChild(el); return { el, p: new THREE.Vector3(x, 0.05, z) }; });

  // ---- hover / tap a board
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  function pick(ev, show) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = boardMesh && ray.intersectObject(boardMesh)[0];
    if (!hit || !show) { tip.hidden = true; return; }
    const q = quads[Math.floor(hit.faceIndex / 2)];
    tip.textContent = `${q.f.id} ${q.f.name}, board ${q.b.i + 1}: ${fmt(q.p.len)} mm from a ${m(q.p.stock)} length${q.p.fromOffcut ? ' (offcut)' : ''}${q.p.split ? ', needs a joint' : ''}`;
    tip.hidden = false;
    tip.style.left = Math.min(ev.clientX - r.left + 12, r.width - tip.offsetWidth - 8) + 'px';
    tip.style.top = Math.max(8, ev.clientY - r.top - tip.offsetHeight - 10) + 'px';
  }
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) pick(e, true); down = null; });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) pick(e, true); else if (e.buttons) tip.hidden = true; });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });

  // ---- render loop, only while on screen
  let dirty = true, visible = false, raf = 0;
  controls.addEventListener('change', () => { dirty = true; });
  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }
  const v3ro = new ResizeObserver(size); v3ro.observe(host); size();
  function frame(now) {
    raf = 0;
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / 600), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      camera.position.lerpVectors(tween.from, tween.to, e); controls.target.lerpVectors(tween.fromT, target, e);
      if (k >= 1) tween = null; dirty = true;
    }
    controls.update();
    if (dirty) {
      renderer.render(scene, camera); dirty = false;
      const w = host.clientWidth, h = host.clientHeight;
      for (const l of LABELS) {
        const p = l.p.clone().project(camera);
        l.el.style.transform = `translate(${((p.x + 1) / 2 * w).toFixed(1)}px,${((1 - p.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`;
        l.el.style.opacity = p.z < 1 ? 1 : 0;
      }
    }
    if (visible) raf = requestAnimationFrame(frame);
  }
  const v3io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
  v3io.observe(host);
  return { update };
})();
if (!V3) { const el = $('v3'); if (el) el.innerHTML = '<p class="meta" style="padding:16px">The 3D view needs WebGL and the three.js library, which did not load here.</p>'; }


// ---------- small isometric wireframe of the building with some faces picked out
// Four views, one from each corner at true isometric elevation; each sheet uses the one that
// faces its boards most squarely (ties go to the side the face is on, so less of the house is in front).
const WIRE = (() => {
  const EL = Math.atan(1 / Math.SQRT2), ce = Math.cos(EL), se = Math.sin(EL);
  const VIEWS = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([dx, dy]) => ({ dx: dx / Math.SQRT2, dy: dy / Math.SQRT2 }));
  // same handedness as the 3D view above (three.js x = X, z = Y, y up), so a corner looks the same in both
  const proj = (v, [X, Y, H]) => [X * v.dy - Y * v.dx, -(H * ce - (X * v.dx + Y * v.dy) * se)];
  const edges = [];
  for (const [kind, x0, x1, y0, y1, a, b, axis] of GEOM.MASSES) {
    const e = (p, q) => edges.push([p, q]);
    const lo = kind === 'wing' ? 0 : a, hi = kind === 'wing' ? a : b;
    const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    c.forEach(([x, y], i) => { const [nx, ny] = c[(i + 1) % 4]; e([x, y, lo], [nx, ny, lo]); e([x, y, hi], [nx, ny, hi]); e([x, y, lo], [x, y, hi]); });
    if (kind === 'wing') {
      if (axis === 'x') { const ym = (y0 + y1) / 2; e([x0, ym, b], [x1, ym, b]); for (const x of [x0, x1]) { e([x, y0, a], [x, ym, b]); e([x, y1, a], [x, ym, b]); } }
      else { const xm = (x0 + x1) / 2; e([xm, y0, b], [xm, y1, b]); for (const y of [y0, y1]) { e([x0, y, a], [xm, y, b]); e([x1, y, a], [xm, y, b]); } }
    }
  }
  const pts = edges.flat(), mid = [0, 1].map(i => (Math.min(...pts.map(p => p[i])) + Math.max(...pts.map(p => p[i]))) / 2);
  // face outline (and openings) in plan coords, plus its outward normal and area
  const shape = (f) => {
    const pl = GEOM.PLACE[f.id]; if (!pl) return null;
    const ring = [...f.bottom].reverse().concat(f.top).map(([x, y]) => GEOM.at(pl, x, y));
    const holes = [...f.holes, ...(f.pv && S.pvOpening ? [f.pv] : [])].filter(h => !(h.label.startsWith('Garage door') && S.garageDoor))
      .map(h => [[h.x0, h.y0], [h.x1, h.y0], [h.x1, h.y1], [h.x0, h.y1]].map(([x, y]) => GEOM.at(pl, x, y)));
    let area = 0; const o = [...f.bottom].reverse().concat(f.top);
    o.forEach(([x, y], i) => { const [nx, ny] = o[(i + 1) % o.length]; area += x * ny - nx * y; });
    const c = ring.reduce((s, p) => s.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
    return { ring, holes, n: pl.n, area: Math.abs(area) / 2, c };
  };
  function svg(faces) {
    const sh = faces.map(shape).filter(Boolean); if (!sh.length) return '';
    let best = VIEWS[0], bestScore = -Infinity;
    for (const v of VIEWS) {
      const score = sh.reduce((s, x) => s + x.area * (Math.max(0, x.n[0] * v.dx * ce + x.n[1] * v.dy * ce + x.n[2] * se) + 1e-3 * ((x.c[0] - mid[0]) * v.dx + (x.c[1] - mid[1]) * v.dy) / 1000), 0);
      if (score > bestScore + 1e-6) { best = v; bestScore = score; }
    }
    const P = (p) => proj(best, p), all = pts.map(P);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]), pad = 900;
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
    const path = (ring) => 'M' + ring.map(p => P(p).map(v => Math.round(v)).join(' ')).join('L') + 'Z';
    const lines = edges.map(([a, b]) => { const [p, q] = [P(a), P(b)]; return `M${Math.round(p[0])} ${Math.round(p[1])}L${Math.round(q[0])} ${Math.round(q[1])}`; }).join('');
    const hl = sh.map(x => `<path d="${path(x.ring)}${x.holes.map(path).join('')}" fill-rule="evenodd"/>`).join('');
    const dir = (best.dy > 0 ? 'north' : 'south') + '-' + (best.dx > 0 ? 'east' : 'west');
    return `<svg class="wire" viewBox="${Math.round(x0)} ${Math.round(y0)} ${Math.round(w)} ${Math.round(h)}" role="img" aria-label="Where this is on the house, seen from the ${dir}">
      <path d="${lines}" fill="none" stroke="var(--mute)" stroke-opacity=".55" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      <g fill="var(--accent)" fill-opacity=".55" stroke="var(--accent)" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-linejoin="round">${hl}</g></svg>
      <span>From the ${dir}</span>`;
  }
  return { svg };
})();
