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
    holes: [{ x0: 15541, x1: 17210, y0: 0, y1: 2601, label: 'W/01 corner glazing' },
            { x0: 17210, x1: 18911, y0: 0, y1: 2601, label: 'Office porch opening', open: true }] }, // the porch runs right out to the verge: no boards below the eave there
  { id: 'N4', el: 'North', name: 'Office porch, pier face at the back', kind: 'wall', src: 'GA-206',
    x0: 18240, x1: 18911, bottom: flat(18240, 18911, 21), top: flat(18240, 18911, 2601), holes: [] },

  // ---------- EAST GA-207 — x from grid 6
  { id: 'E1', el: 'East', name: 'East wing east wall', kind: 'wall', src: 'GA-207',
    x0: -208, x1: 14437, bottom: flat(-208, 14437, 23), top: flat(-208, 14437, 2604),
    holes: [{ x0: -208, x1: 35, y0: 0, y1: 2604, label: 'Office porch, in front of W/01', open: true }, // the corner glazing meets W/01 edge to edge, 243 mm in from the gable
            { x0: 35, x1: 1958, y0: 0, y1: 2604, label: 'Corner glazing + door (office porch)' },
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
    // GA-203: 208 | 1,006 | 1,198 W/10 | 1,718 from the outer face; floor to 2.6 m (owner's figure)
    holes: [{ x0: 1006, x1: 2204, y0: 0, y1: 2600, label: 'W/10' }] },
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

// ---------- SOFFITS, HEAD REVEALS AND JAMBS — measured on GA-203 against the GA-205 eave lines (sheets share one origin).
// The south wing's south and west-court walls are WT-01 (208 mm outside the structure) set between WT-02 corner blocks
// (462 mm), so they sit 255 mm behind the eave; their windows sit at the structure face, 465 mm behind it. Openings in
// flush walls are set back by their frame depth. Soffit and head boards run front to back, so each piece is as long as
// the recess is deep. `base` names the eave or wall plane the face hangs off (see view3d.js BASES).
const stepped = (x0, x1, d, deeper) => {
  const pts = [[x0, d]];
  for (const [a, b, dd] of deeper.map(([a, b, dd]) => [Math.max(a, x0), Math.min(b, x1), dd]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])) {
    pts.push([a, d], [a, dd], [b, dd], [b, d]);
  }
  pts.push([x1, d]);
  return pts;
};
const holesOf = (id, re) => MODEL.find(f => f.id === id).holes.filter(h => re.test(h.label));
const S1_WIN = holesOf('S1', /^W\/0[4-9]/);
// for the 3D view: stretches of a face set back from its plane, [x0, x1, wall depth, glazing depth]
MODEL.find(f => f.id === 'S1').recess = [[342, 17690, 255, 465]]; // WT-01 wall between the corner blocks
MODEL.find(f => f.id === 'H1').recess = [[1013, 3921, 255, 465]];
MODEL.find(f => f.id === 'E1').recess = [[-208, 2004, 1702, 1702], [2004, 4033, 1470, 1470]]; // the office under its porch roof
MODEL.find(f => f.id === 'N3').recess = [[15541, 17210, 0, 243]]; // only W/01 is set back; the gable boards above it stay on the gable line
const SOFFITS = [
  // [id, name, base, height, x0, x1, depth, deeper: [[x0, x1, depth]], opt]
  ['F1', 'South wall soffit, under the eave', 'S', 2601, 342, 17690, 255, S1_WIN.map(h => [h.x0, h.x1, 465]), []],
  ['F2', 'West court soffit, south wing north wall', 'Nsw', 2601, 1006, 3921, 255, [[1006, 2204, 465]], ['hidden']],
  ['F3', 'Courtyard soffit above D/11', 'Nsw', 2601, 6877, 9523, 440, [], ['courtyard']],
  ['F4', 'Soffit above D/18', 'E', 2604, 9137, 14437, 340, [], []],
  ['F5', 'Office porch ceiling, under the cantilevered roof', 'E', 2604, -208, 4033, 1470, [[-208, 2004, 1702]], []],
  ['F6', 'W/03 head', 'E', 2603, 16804, 18804, 240, [], []],
  ['F7', 'Garage door D/20 head', 'Ng', 2601, 442, 8541, 205, [], []],
  ['F8', 'Office soffit in front of W/01, under the gable', 'Nn', 2601, 15541, 17210, 243, [], []],
  ['F9', 'Courtyard soffit above D/17', 'Ew', 2604, 6278, 11578, 440, [], ['courtyard']],
  ['F10', 'W/11 head', 'Wl', 2601, 7716, 8729, 210, [], []],
  ['F11', 'W/12 head', 'Wl', 2604, 9745, 10749, 210, [], []],
  ['F12', 'D/03 head', 'Wl', 2603, 11991, 12985, 285, [], []],
  ['F13', 'Courtyard window head, link north wall', 'Cn', 2600, 9006, 10206, 210, [], ['courtyard']],
  ['F14', 'Office porch: ceiling over the W/02 recess', 'E', 2604, 4033, 4364, 801, [], [], 669],
];
for (const [id, name, base, h, x0, x1, d, deeper, opt, d0 = 0] of SOFFITS) {
  MODEL.push({ id, el: 'Soffit', name, kind: 'soffit', src: 'GA-203 + GA-205', opt: ['soffits', ...opt],
    x0, x1, bottom: flat(x0, x1, 0), top: stepped(x0, x1, d, deeper), holes: [], place: { base, h, d0 } });
}
// Jambs: vertical boards on the sides of each recess. [label, base, x on that plane, side (+1 = opening is at +x),
// depth starts behind the plane, depth, y0, y1, opt]. Laid out side by side on one sheet; `place` puts them back in 3D.
const JAMBS = [
  ['South wall, east corner block', 'S', 342, 1, 0, 255, 21, 2601, []],
  ['South wall, west corner block', 'S', 17690, -1, 0, 255, 21, 2601, []],
  ...S1_WIN.flatMap(h => [[`${h.label} east jamb`, 'S', h.x0, 1, 255, 210, Math.max(21, h.y0), h.y1, []],
                          [`${h.label} west jamb`, 'S', h.x1, -1, 255, 210, Math.max(21, h.y0), h.y1, []]]),
  ['West court, corner block', 'Nsw', 1006, 1, 0, 255, 21, 2601, ['hidden']],
  ['West court, against the link', 'Nsw', 3921, -1, 0, 255, 21, 2601, ['hidden']],
  ['W/10 west jamb', 'Nsw', 1006, 1, 255, 210, 21, 2600, ['hidden']],
  ['W/10 east jamb', 'Nsw', 2204, -1, 255, 210, 21, 2600, ['hidden']],
  ['D/11 west side', 'Nsw', 6877, 1, 0, 440, 21, 2601, ['courtyard']],
  ['D/11 east side', 'Nsw', 9523, -1, 0, 440, 21, 2601, ['courtyard']],
  ['D/17 south side', 'Ew', 6278, 1, 0, 440, 23, 2604, ['courtyard']],
  ['D/17 north side', 'Ew', 11578, -1, 0, 440, 23, 2604, ['courtyard']],
  ['D/18 south jamb', 'E', 9137, 1, 0, 340, 23, 2604, []],
  ['D/18 north jamb', 'E', 14437, -1, 0, 340, 23, 2604, []],
  ['W/03 jamb', 'E', 16804, 1, 0, 240, 23, 2603, []],
  ['W/03 jamb', 'E', 18804, -1, 0, 240, 23, 2603, []],
  ['Office: W/01 west jamb, under the gable', 'Nn', 15541, 1, 0, 243, 21, 2601, []],
  ['Office: wall end beside the corner glazing', 'E', 2004, -1, 1470, 232, 23, 2604, []],
  ['Office: east wall in the W/02 recess', 'E', 4033, 0, 1470, 331, 23, 2604, [], 1],
  ['Office porch: pier side of the W/02 recess', 'E', 4033, 0, 669, 331, 23, 2604, [], -1],
  ['Garage door D/20 jamb', 'Ng', 442, 1, 0, 205, 21, 2601, []],
  ['Garage door D/20 jamb', 'Ng', 8541, -1, 0, 205, 21, 2601, []],
  ['W/11 jamb', 'Wl', 7716, 1, 0, 210, 1228, 2601, []],
  ['W/11 jamb', 'Wl', 8729, -1, 0, 210, 1228, 2601, []],
  ['W/12 jamb', 'Wl', 9745, 1, 0, 210, 1228, 2604, []],
  ['W/12 jamb', 'Wl', 10749, -1, 0, 210, 1228, 2604, []],
  ['D/03 jamb', 'Wl', 11991, 1, 0, 285, 23, 2603, []],
  ['D/03 jamb', 'Wl', 12985, -1, 0, 285, 23, 2603, []],
  ['Courtyard window jamb, link north wall', 'Cn', 9006, 1, 0, 210, 21, 2600, ['courtyard']],
  ['Courtyard window jamb, link north wall', 'Cn', 10206, -1, 0, 210, 21, 2600, ['courtyard']],
];
{ let cur = 0;
  JAMBS.forEach(([name, base, x, side, d0, d, y0, y1, opt, par], i) => {
    // par: a strip parallel to the base plane at depth d0, d long, facing out (1) or in (-1); otherwise a jamb at right angles
    MODEL.push({ id: 'J' + (i + 1), el: 'Jamb', name, kind: 'reveal', src: 'GA-203', opt: ['reveals', ...opt],
      x0: cur, x1: cur + d, bottom: flat(cur, cur + d, y0), top: flat(cur, cur + d, y1), holes: [], place: { base, x, side, d0, par } });
    cur += d + 300;
  });
}
const FLUSH_KINDS = new Set(['roof', 'soffit', 'reveal']); // no extra board below the base on these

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
  // boards are spaced to fit the face exactly; short soffits and jambs round up, since a board can't be stretched
  const span = (f.x1 - f.x0) / cover;
  const n = Math.max(1, FLUSH_KINDS.has(f.kind) && f.kind !== 'roof' ? Math.ceil(span - 1e-6) : Math.round(span));
  const w = (f.x1 - f.x0) / n;
  const holes = f.holes.slice();
  if (f.pv && o.pvOpening) holes.push(f.pv);
  const boards = [];
  for (let i = 0; i < n; i++) {
    // sample at both edges + centre so a board that touches a hole or a rake is cut to its longest edge
    const xa = f.x0 + i * w, xc = xa + w / 2, xb = xa + w;
    const xs = [xa + 0.5, xc, xb - 0.5];
    const bot = Math.min(...xs.map(x => at(f.bottom, x, f.step)));
    const top = Math.max(...xs.map(x => at(f.top, x, f.step)));
    let segs = [[bot - (FLUSH_KINDS.has(f.kind) ? 0 : o.base), top]];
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
  return MODEL.filter(f => [].concat(f.opt || []).every(k => o[k]));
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

if (typeof module !== 'undefined') module.exports = { FLUSH_KINDS, MODEL, sliceFace, plan, autoPick, activeFaces, collect };
