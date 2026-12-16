// Courtyard House — external cladding model + cut-list engine.
// All dims mm. Faces measured from GA-205..209 (DRAFT 09/12/2026) vector geometry at 1:50.
// Each face: x along the face, y up from FFL (walls) or up-slope from the eave edge (roofs).
// top/bottom are polylines [[x,y],...]; holes are rectangles {x0,x1,y0,y1,label}.
const RAKE_MAIN = 4394;   // south + east wing roof rake (3,367 plan × 2,824 rise to the 5,425 ridge, 40°)
const RAKE_GAR = 3916;    // garage roof rake (3,000 plan × 2,517 rise, 40°)
const SLOPE_K = RAKE_MAIN / 3367; // plan → slope factor (same 40° pitch on all three)
const gable = (x0, x1, eave, ax, ay) => [[x0, eave], [ax, ay], [x1, eave]];
const flat = (x0, x1, y) => [[x0, y], [x1, y]];

const MODEL = [
  // ---------- NORTH (front) GA-206 — x from grid A
  { id: 'N1', el: 'North', name: 'Garage north wall, piers', kind: 'wall', src: 'GA-206',
    x0: 62, x1: 8928, bottom: flat(62, 8928, 21), top: flat(62, 8928, 2601),
    holes: [{ x0: 442, x1: 8541, y0: 0, y1: 2601, label: 'Garage door D/20 (counted separately)' }] },
  { id: 'N2', el: 'North', name: 'Garage door D/20 (clad leaf)', kind: 'door', src: 'GA-206', opt: 'garageDoor',
    x0: 442, x1: 8541, bottom: flat(442, 8541, 21), top: flat(442, 8541, 2601), holes: [] },
  { id: 'N3', el: 'North', name: 'East wing north gable', kind: 'gable', src: 'GA-206',
    x0: 12178, x1: 18911, bottom: flat(12178, 18911, 21), top: gable(12178, 18911, 2601, 15544, 5425),
    holes: [{ x0: 15541, x1: 18240, y0: 0, y1: 2601, label: 'W/01, W/02 corner glazing' }] },
  { id: 'N4', el: 'North', name: 'NE porch, recessed back wall', kind: 'wall', src: 'GA-206',
    x0: 18240, x1: 18911, bottom: flat(18240, 18911, 21), top: flat(18240, 18911, 2601), holes: [] },

  // ---------- EAST GA-207 — x from grid 6
  { id: 'E1', el: 'East', name: 'East wing east wall', kind: 'wall', src: 'GA-207',
    x0: -208, x1: 14437, bottom: flat(-208, 14437, 23), top: flat(-208, 14437, 2604),
    holes: [{ x0: 26, x1: 1958, y0: 0, y1: 2604, label: 'W/01 + door (NE porch)' },
            { x0: 9137, x1: 14437, y0: 0, y1: 2604, label: 'D/18 sliding doors' }] },
  { id: 'E2', el: 'East', name: 'South wing east gable', kind: 'gable', src: 'GA-207',
    x0: 14437, x1: 21174, bottom: flat(14437, 21174, 23), top: gable(14437, 21174, 2604, 17804, 5425),
    holes: [{ x0: 16804, x1: 18804, y0: 0, y1: 2603, label: 'W/03' }] },

  // ---------- SOUTH (rear) GA-208 — x from grid F
  { id: 'S1', el: 'South', name: 'South wing south wall', kind: 'wall', src: 'GA-208',
    x0: -208, x1: 18912, bottom: flat(-208, 18912, 21), top: flat(-208, 18912, 2601),
    // W/04 and W/05 are 1,300 mm tall and W/06 2,200 mm, down from the head (owner's figures; GA-208 draws them full height)
    holes: [
      { x0: 345, x1: 1151, y0: 2601 - 1300, y1: 2601, label: 'W/04' },
      { x0: 4826, x1: 5631, y0: 2601 - 1300, y1: 2601, label: 'W/05' },
      { x0: 7471, x1: 8475, y0: 2601 - 2200, y1: 2601, label: 'W/06' },
      { x0: 8677, x1: 9681, y0: 0, y1: 2601, label: 'W/07' },
      { x0: 13370, x1: 14370, y0: 0, y1: 2601, label: 'W/08' },
      { x0: 16500, x1: 17698, y0: 0, y1: 2601, label: 'W/09' }] },

  // ---------- WEST GA-209 — x from grid 1
  { id: 'W1', el: 'West', name: 'South wing west gable', kind: 'gable', src: 'GA-209',
    x0: -466, x1: 6272, bottom: flat(-466, 6272, 23), top: gable(-466, 6272, 2604, 2904, 5425), holes: [] },
  { id: 'W2', el: 'West', name: 'Link west wall (to parapet)', kind: 'wall', src: 'GA-209',
    x0: 6272, x1: 12985, bottom: [[6272, 23], [10658, 23], [10971, 31], [12985, 46]], top: flat(6272, 12985, 3288),
    holes: [
      { x0: 7716, x1: 8729, y0: 1228, y1: 2601, label: 'W/11' },
      { x0: 9745, x1: 10749, y0: 1228, y1: 2604, label: 'W/12' },
      { x0: 11991, x1: 12985, y0: 0, y1: 2603, label: 'D/03' }] },
  { id: 'W3', el: 'West', name: 'Garage west gable', kind: 'gable', src: 'GA-209',
    x0: 12985, x1: 18985, bottom: [[12985, 47], [13761, 58], [16070, 77], [17553, 91], [18985, 132]],
    top: gable(12985, 18985, 2604, 15985, 5121), holes: [] },

  // ---------- Faces no elevation shows — measured from roof plan GA-205, openings not drawn
  { id: 'H1', el: 'Hidden', name: 'West court: south wing north wall', kind: 'wall', src: 'GA-203 + GA-205 plans', opt: 'hidden',
    x0: -208, x1: 3921, bottom: flat(-208, 3921, 21), top: flat(-208, 3921, 2601),
    // GA-203: 208 | 1,006 | 1,198 W/10 | 1,718 from the outer face; sill and head not drawn, taken as W/11 and W/12
    holes: [{ x0: 1006, x1: 2204, y0: 1228, y1: 2601, label: 'W/10' }] },
  { id: 'H2', el: 'Hidden', name: 'West court: garage south wall', kind: 'wall', src: 'GA-203 + GA-205 plans', opt: 'hidden',
    x0: 61, x1: 3921, bottom: flat(61, 3921, 21), top: flat(61, 3921, 2601), holes: [] },
  { id: 'H3', el: 'Hidden', name: 'Entry court: garage east gable', kind: 'gable', src: 'GA-203 + GA-205 plans', opt: 'hidden',
    x0: 15301, x1: 18991, bottom: flat(15301, 18991, 50), top: [[15301, 2604 + 2517 * (1 - 690 / 3000)], [15991, 5121], [18991, 2604]],
    holes: [{ x0: 15301, x1: 15864, y0: 2601, y1: 3288, label: 'Canopy junction' }] },
  { id: 'H4', el: 'Hidden', name: 'Entry court: east wing west wall', kind: 'wall', src: 'GA-203 + GA-205 plans', opt: 'hidden',
    x0: 15301, x1: 20923, bottom: flat(15301, 20923, 23), top: flat(15301, 20923, 2604), holes: [] },

  // ---------- East wing's south gable end: stands above the south wing's north slope (box gutter on GA-205).
  // Hidden behind the south wing on GA-208; edge-on on GA-207.
  { id: 'H5', el: 'Hidden', name: 'East wing south gable, above the south wing roof', kind: 'gable', src: 'GA-205 + GA-207',
    x0: 12177, x1: 18911, bottom: flat(12177, 18911, 2604), top: gable(12177, 18911, 2604, 15544, 5425), holes: [] },

  // ---------- Internal courtyard — from the roof plan GA-205 and the courtyard section; only the walls marked as clad
  { id: 'C1', el: 'Courtyard', name: 'Courtyard: south wing north wall', kind: 'court', src: 'GA-205 plan + section', opt: 'courtyard',
    x0: 6877, x1: 12177, bottom: flat(6877, 12177, 21), top: flat(6877, 12177, 2601),
    holes: [{ x0: 6877, x1: 12177 - 3112, y0: 0, y1: 2601, label: 'D/11 glazing' }] },
  { id: 'C2', el: 'Courtyard', name: 'Courtyard: link east wall (to parapet)', kind: 'court', src: 'GA-205 plan', opt: 'courtyard',
    x0: 6272, x1: 11578, bottom: flat(6272, 11578, 21), top: flat(6272, 11578, 3288), holes: [] },
  { id: 'C3', el: 'Courtyard', name: 'Courtyard: link north wall (to parapet)', kind: 'court', src: 'GA-205 plan', opt: 'courtyard',
    x0: 6877, x1: 12177, bottom: flat(6877, 12177, 21), top: flat(6877, 12177, 3288),
    holes: [{ x0: 9006, x1: 10206, y0: 0, y1: 2600, label: 'Window, 1.2 m, floor to 2.6 m' }] },

  // ---------- ROOFS GA-205 — x along the eave (plan coords), y up-slope from the eave edge
  { id: 'R1', el: 'Roof', name: 'South wing, south slope (PV side)', kind: 'roof', src: 'GA-205',
    x0: -208, x1: 18911, bottom: flat(-208, 18911, 0), top: flat(-208, 18911, RAKE_MAIN),
    holes: [], pv: { x0: 451, x1: 18251, y0: Math.round(433 * SLOPE_K), y1: Math.round(3080 * SLOPE_K), label: 'PV array' } },
  { id: 'R2', el: 'Roof', name: 'South wing, north slope', kind: 'roof', src: 'GA-205',
    x0: -208, x1: 18911, bottom: [[-208, 0], [3921, 0], [3921, 1061], [4281, 1061], [4281, 587], [6517, 587], [6517, 1061], [6877, 1061], [6877, 0], [18911, 0]],
    top: flat(-208, 18911, RAKE_MAIN), holes: [], step: true },
  { id: 'R3', el: 'Roof', name: 'East wing, east slope', kind: 'roof', src: 'GA-205',
    x0: 6278, x1: 20923, bottom: flat(6278, 20923, 0), top: flat(6278, 20923, RAKE_MAIN), holes: [] },
  { id: 'R4', el: 'Roof', name: 'East wing, west slope', kind: 'roof', src: 'GA-205',
    x0: 6278, x1: 20923, bottom: [[6278, 0], [11578, 0], [11578, 1062], [11938, 1062], [11938, 589], [14941, 589], [14941, 1062], [15301, 1062], [15301, 0], [20923, 0]],
    top: flat(6278, 20923, RAKE_MAIN), holes: [], step: true },
  { id: 'R5', el: 'Roof', name: 'Garage, north slope', kind: 'roof', src: 'GA-205',
    x0: 61, x1: 8927, bottom: flat(61, 8927, 0), top: flat(61, 8927, RAKE_GAR), holes: [] },
  { id: 'R6', el: 'Roof', name: 'Garage, south slope', kind: 'roof', src: 'GA-205',
    x0: 61, x1: 8927, bottom: [[61, 0], [3921, 0], [3921, 1065], [4281, 1065], [4281, 581], [8927, 581]],
    top: flat(61, 8927, RAKE_GAR), holes: [], step: true },
];

// piecewise-linear (or stepped) lookup
function at(poly, x, step) {
  if (x <= poly[0][0]) return poly[0][1];
  for (let i = 1; i < poly.length; i++) {
    const [xa, ya] = poly[i - 1], [xb, yb] = poly[i];
    if (x <= xb) {
      if (step || xb === xa) return x < xb ? ya : yb;
      return ya + (yb - ya) * (x - xa) / (xb - xa);
    }
  }
  return poly[poly.length - 1][1];
}

// Slice a face into boards. Returns [{face, i, x, pieces:[{y0,y1,len}]}]
function sliceFace(f, cover, o) {
  const n = Math.max(1, Math.round((f.x1 - f.x0) / cover));
  const w = (f.x1 - f.x0) / n; // boards are spaced to fit the face exactly
  const holes = f.holes.slice();
  if (f.pv && o.pvOpening) holes.push(f.pv);
  const boards = [];
  for (let i = 0; i < n; i++) {
    // sample at both edges + centre so a board that touches a hole or a rake is cut to its longest edge
    const xa = f.x0 + i * w, xc = xa + w / 2, xb = xa + w;
    const xs = [xa + 0.5, xc, xb - 0.5];
    const bot = Math.min(...xs.map(x => at(f.bottom, x, f.step)));
    const top = Math.max(...xs.map(x => at(f.top, x, f.step)));
    let segs = [[bot - (f.kind === 'roof' ? 0 : o.base), top]];
    for (const h of holes) {
      if (xc <= h.x0 || xc >= h.x1) continue;
      const next = [];
      for (const [a, b] of segs) {
        if (h.y1 <= a || h.y0 >= b) { next.push([a, b]); continue; }
        if (h.y0 > a) next.push([a, h.y0]);
        if (h.y1 < b) next.push([h.y1, b]);
      }
      segs = next;
    }
    const pieces = segs.filter(([a, b]) => b - a >= 40).map(([a, b]) => ({ y0: a, y1: b, len: Math.round(b - a) }));
    boards.push({ face: f.id, i, x: xa, w, pieces });
  }
  return boards;
}

function activeFaces(o) {
  return MODEL.filter(f => !(f.opt && !o[f.opt]));
}

// Collect every piece once for a given set of options.
function collect(o) {
  const pieces = [];
  for (const f of activeFaces(o)) for (const b of sliceFace(f, o.cover, o))
    for (const p of b.pieces) pieces.push({ face: f.id, board: b.i, ...p, need: p.len + o.allow });
  return pieces.sort((a, b) => b.need - a.need);
}

// Assign each piece a stock length: first-fit-decreasing, optionally cutting
// later (shorter) pieces from the offcuts of boards already bought.
function plan(o, stock, pieces) {
  pieces = pieces || collect(o);
  stock = stock.slice().sort((a, b) => a - b);
  const max = stock[stock.length - 1];
  const counts = {}; let boughtLen = 0, joints = 0;
  const pool = []; // sorted ascending remaining offcut lengths, each {rem,len}
  const insert = (e) => { let lo = 0, hi = pool.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pool[m].rem < e.rem) lo = m + 1; else hi = m; } pool.splice(lo, 0, e); };
  const buy = (len) => { counts[len] = (counts[len] || 0) + 1; boughtLen += len; };
  for (const p of pieces) {
    let need = p.need;
    p.split = need > max; p.fromOffcut = false;
    if (p.split) joints++;
    while (need > max) { buy(max); need -= max - o.allow; }
    let lo = 0, hi = pool.length;
    if (o.reuse) { while (lo < hi) { const m = (lo + hi) >> 1; if (pool[m].rem < need) lo = m + 1; else hi = m; } }
    if (o.reuse && lo < pool.length) {
      const host = pool.splice(lo, 1)[0];
      p.stock = host.len; p.fromOffcut = true;
      const rem = host.rem - need - o.kerf;
      if (rem >= o.minOffcut) insert({ rem, len: host.len });
    } else {
      const len = stock.find(s => s >= need);
      buy(len); p.stock = p.split ? max : len;
      const rem = len - need - o.kerf;
      if (rem >= o.minOffcut) insert({ rem, len });
    }
  }
  const usedLen = pieces.reduce((s, p) => s + p.len, 0);
  return { pieces, counts, boughtLen, usedLen, joints, waste: 1 - usedLen / boughtLen };
}

// Best k lengths from the available list (exhaustive; list is short). `lock` are always included.
function autoPick(o, avail, k, lock) {
  const pieces = collect(o);
  avail = avail.filter(a => !lock.includes(a)).sort((a, b) => a - b);
  k = Math.max(0, k - lock.length);
  let best = null;
  const rec = (start, chosen) => {
    if (chosen.length === k) {
      const set = [...chosen, ...lock].sort((a, b) => a - b);
      if (!set.length) return;
      const r = plan(o, set, pieces.map(p => ({ ...p })));
      const score = r.boughtLen + r.joints * 1e7;
      if (!best || score < best.score) best = { set, score, r };
      return;
    }
    for (let i = start; i < avail.length; i++) rec(i + 1, [...chosen, avail[i]]);
  };
  rec(0, []);
  return best;
}

if (typeof module !== 'undefined') module.exports = { MODEL, sliceFace, plan, autoPick, activeFaces, collect };
