// ===== Round 354: skin-specific tiers T0..T8. ONE engine (window.hubR354) draws the tier parts of whatever look is equipped (or the default look): T1 trail pieces from the material, T2 ring of the material, T3 swell, T4 companion = a small copy of the same look, T5 two light layers + hum, T6 shock at the real contact, T7 crown, T8 final (hi colour, full trail). The same engine draws the live asteroid (called from drawTier in script-115) and every showroom preview, so card / gallery / preview / app agree. The tier NUMBER is never calculated here: it is passed in (live = the existing tier, preview = the picked tier, nothing is saved).
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || W.hubR354) return;
  var TAU = Math.PI * 2, rgba = A.rgba, mix = A.mix, hs = A.hs, rngf = A.rngf;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { u = cl(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function H() { return W.hubR312; }
  function itemOf(id) { return A.by[id] || (H() && H().byId[id]) || null; }
  function lean() { return !!W.__r348lean; }
  var WH = [255, 255, 255];

  // ---------- families: which pieces, crown, shock and hum a material uses ----------
  var FAM = {
    stone: { pk: ['chip', 'grain'], cr: 'shards', sh: 'dust', hm: 'rumble', g: 0.5, hi: 'own', d: 'Rock dust and chips' },
    iron: { pk: ['fleck', 'chip'], cr: 'plates', sh: 'spark', hm: 'ring', g: 0.6, hi: 'own', d: 'Metal filings and chipped plates' },
    rust: { pk: ['fleck', 'chip', 'grain'], cr: 'plates', sh: 'spark', hm: 'ring', g: 0.5, hi: 'warm', d: 'Rust dust, chipped metal, warm metal at the top' },
    volc: { pk: ['chip', 'ember', 'chip'], cr: 'ridge', sh: 'ember', hm: 'rumble', g: -0.3, hi: 'warm', d: 'Volcanic dust and shards, warm cracks' },
    molten: { pk: ['ember', 'chip', 'ember'], cr: 'ridge', sh: 'ember', hm: 'rumble', g: -0.8, hi: 'warm', d: 'Embers and molten fragments' },
    moss: { pk: ['mote', 'needle', 'mote'], cr: 'branch', sh: 'leaf', hm: 'soft', g: -0.2, hi: 'own', d: 'Green motes, needles and branches' },
    sand: { pk: ['grain', 'grain', 'chip'], cr: 'wind', sh: 'dust', hm: 'rumble', g: 0.2, hi: 'own', d: 'Flowing grains, wind-carved crown' },
    clay: { pk: ['chip', 'grain'], cr: 'wind', sh: 'dust', hm: 'rumble', g: 0.4, hi: 'warm', d: 'Baked dust and cracked fragments' },
    slate: { pk: ['slab', 'chip'], cr: 'plates', sh: 'dust', hm: 'rumble', g: 0.5, hi: 'own', d: 'Thin layered slate chips' },
    ice: { pk: ['ice', 'flake', 'ice'], cr: 'icepoints', sh: 'frost', hm: 'air', g: 0.3, hi: 'cool', d: 'Clear ice chips and clear points' },
    frost: { pk: ['flake', 'grain', 'flake'], cr: 'branch', sh: 'frost', hm: 'air', g: 0.2, hi: 'cool', fr: 1, d: 'Frost dust, branching frost' },
    glass: { pk: ['shard', 'shard', 'drop'], cr: 'facets', sh: 'facet', hm: 'chime', g: 0.2, hi: 'cool', d: 'Translucent shards, glass faces' },
    crystal: { pk: ['shard', 'ice'], cr: 'crystals', sh: 'facet', hm: 'chime', g: 0.2, hi: 'own', d: 'Crystal chips and points' },
    amber: { pk: ['drop', 'chip', 'drop'], cr: 'facets', sh: 'dust', hm: 'soft', g: 0.3, hi: 'warm', d: 'Warm translucent pieces' },
    jade: { pk: ['chip', 'grain', 'chip'], cr: 'shards', sh: 'vein', hm: 'soft', g: 0.3, hi: 'own', d: 'Polished fragments, veins light up' },
    petal: { pk: ['petal', 'petal', 'grain'], cr: 'petals', sh: 'petal', hm: 'soft', g: 0.15, hi: 'own', d: 'Mineral petals' },
    aurora: { pk: ['ribbon', 'spark'], cr: 'ribbons', sh: 'wave', hm: 'air', g: -0.3, hi: 'cool', d: 'Ribbons of colour' },
    void: { pk: ['frag', 'frag', 'spark'], cr: 'spires', sh: 'inward', hm: 'sub', g: 0, hi: 'cool', d: 'Dark fragments, light bends inward' },
    star: { pk: ['spark', 'ember'], cr: 'rays', sh: 'channel', hm: 'chime', g: -0.4, hi: 'warm', d: 'Star fragments and channels of light' },
    arch: { pk: ['arc', 'frag', 'arc'], cr: 'arches', sh: 'wave', hm: 'ring', g: 0, hi: 'cool', d: 'Arches and engraved fragments' },
    ash: { pk: ['grain', 'frag', 'grain'], cr: 'wind', sh: 'dust', hm: 'soft', g: -0.3, hi: 'warm', d: 'Ash and dark fragments' },
    pearl: { pk: ['drop', 'grain', 'drop'], cr: 'facets', sh: 'wave', hm: 'soft', g: 0.2, hi: 'cool', d: 'Smooth growths and soft plates' },
    toxic: { pk: ['mote', 'chip', 'mote'], cr: 'shards', sh: 'leaf', hm: 'soft', g: -0.3, hi: 'own', d: 'Green pockets light nearby fragments' },
    shell: { pk: ['arc', 'chip', 'arc'], cr: 'arches', sh: 'wave', hm: 'sub', g: 0, hi: 'cool', d: 'Shell pieces around a small world' },
    storm: { pk: ['spark', 'frag', 'spark'], cr: 'rays', sh: 'spark', hm: 'ring', g: 0, hi: 'cool', d: 'Core fragments and arcs' },
    mixed: { pk: ['chip', 'shard', 'drop', 'fleck'], cr: 'crystals', sh: 'dust', hm: 'rumble', g: 0.3, hi: 'own', d: 'Mixed minerals' }
  };
  var KW = [[/collector|curator/, 'mixed'], [/glacier|froststone|\bice\b/, 'ice'], [/frost/, 'frost'], [/glass|prism|opal/, 'glass'], [/aurora/, 'aurora'], [/void|abyss|onyx|midnight|phantom/, 'void'], [/nova|solar|pulsar|sun\b/, 'star'], [/magma|ember|coal|blazing|forge|phoenix/, 'molten'], [/basalt|pumice|flint|volcan/, 'volc'], [/iron|zinc|copper|surveyor/, 'iron'], [/rust/, 'rust'], [/moss|pine|verdant|seed/, 'moss'], [/sand|chalk|granite/, 'sand'], [/clay/, 'clay'], [/slate/, 'slate'], [/amber/, 'amber'], [/jade/, 'jade'], [/rose|bloom|petal/, 'petal'], [/eclipse|orrery|archiv|citadel|cathedral|tidal|horizon|mirror|halo/, 'arch'], [/ash|dusk|dust/, 'ash'], [/pearl|moonstone|marble/, 'pearl'], [/toxic/, 'toxic'], [/world/, 'shell'], [/storm/, 'storm'], [/cobalt|quartz|crystal|topaz|beryl|lapis|garnet|agate|comet|twinflare|orbit/, 'crystal']];
  var OVR = { def_ast: { f: 'stone', hi: [255, 238, 214] }, set_a: { f: 'mixed', bal: 1 }, set_b: { f: 'mixed', ela: 1 }, set_c: { f: 'arch', seq: 1 }, cx_prism: { f: 'glass', rb: 1 }, sr_prism: { f: 'glass', rb: 1 }, cx_pulsar: { f: 'star', pulse: 1 }, my_pulsar: { f: 'star', pulse: 1 }, cx_solar: { f: 'star', ch: 1 }, ast_nova: { f: 'star' }, sr_eclipse: { f: 'arch', arch: 1 }, sr_storm: { f: 'storm' }, sr_bloom: { f: 'petal', blade: 1 }, sr_solar: { f: 'star', ch: 1, mech: 1 }, sr_abyss: { f: 'void', crowned: 1 }, sr_world: { f: 'shell' }, sr_glacier: { f: 'ice', seam: 1 }, sr_emberforge: { f: 'molten', chan: 1 }, sr_verdant: { f: 'moss', vein: 1 }, ast_aurora: { f: 'aurora' }, cx_dusk: { f: 'ash', hi: [225, 160, 215] }, cx_void: { f: 'void' }, ast_ice: { f: 'ice' }, ast_frost: { f: 'frost' }, ast_glass: { f: 'glass' }, sr_froststone: { f: 'frost', pale: 1 }, sr_ironstone: { f: 'iron' }, sr_basalt: { f: 'volc' }, ast_basalt: { f: 'volc', dark: 1 }, cx_ash: { f: 'ash' }, cx_rose: { f: 'petal' }, cx_toxic: { f: 'toxic' }, cx_magma: { f: 'molten', plates: 1 }, ast_ember: { f: 'molten', crack: 1 } };
  var LC = {};
  function lang(id) {
    if (LC[id]) return LC[id]; var it = itemOf(id) || { id: id, n: id, c: [160, 164, 176] }, nm = String(it.n || id).toLowerCase(), o = OVR[id] || {}, fam = o.f;
    if (!fam) { for (var i = 0; i < KW.length; i++) if (KW[i][0].test(nm)) { fam = KW[i][1]; break; } }
    fam = fam || 'stone'; var F = FAM[fam], r = rngf(hs('r354|' + id)), sp = null; try { sp = W.hubR352 && W.hubR352.spec && it.s === 'ast' && id.indexOf('def_') !== 0 ? W.hubR352.spec(it) : null; } catch (e) {}
    var col = (sp && sp.l) || it.c || [170, 172, 184]; col = col.map(Math.round); var col2 = mix((sp && sp.b) || col, col, 0.35);
    var hi = o.hi || (F.hi === 'cool' ? mix(col, [190, 228, 255], 0.74) : F.hi === 'warm' ? mix(col, [255, 218, 150], 0.74) : mix(col, WH, 0.58));
    var L = { id: id, fam: fam, d: F.d, pk: F.pk, cr: F.cr, sh: F.sh, hm: F.hm, g: F.g, fr: F.fr, col: col, col2: col2, hi: hi.map(Math.round), o: o,
      rn: 9 + Math.floor(r() * 6), tilt: -0.55 + r() * 0.5, rs: 1.75 + r() * 0.3, dir: r() < 0.5 ? 1 : -1, cn: 5 + Math.floor(r() * 4), csp: 0.3 + r() * 0.14, cw: 0.9 + r() * 0.7, c0: r() * TAU, ct: -0.4 + r() * 0.8, q: r(), sz: 0.85 + r() * 0.5, cs: 0.8 + r() * 0.5, off: r() * TAU };
    if (o.bal) { L.rn = 12; L.cn = 6; } if (o.ela) { L.rn = 15; L.cn = 8; L.rs = 2.1; }
    return (LC[id] = L);
  }

  // ---------- small pieces (drawn at the origin, size s px, rotation a) ----------
  function pc(x, k, s, c, c2, a, q, t) {
    x.save(); x.rotate(a);
    if (k === 'grain') { x.fillStyle = rgba(c, 0.95); x.beginPath(); x.arc(0, 0, Math.max(0.6, s * 0.5), 0, TAU); x.fill(); }
    else if (k === 'chip') { x.fillStyle = rgba(c, 1); x.strokeStyle = rgba(c2, 0.9); x.lineWidth = 0.6; x.beginPath(); x.moveTo(-s, -s * 0.2 * (1 + q)); x.lineTo(-s * 0.3, -s * 0.9); x.lineTo(s * 0.9, -s * 0.3); x.lineTo(s * 0.6, s * 0.8); x.lineTo(-s * 0.7, s * 0.6); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'fleck') { x.fillStyle = rgba(c, 1); x.fillRect(-s * 1.2, -s * 0.28, s * 2.4, s * 0.56); x.fillStyle = rgba(c2, 0.9); x.fillRect(-s * 1.2, -s * 0.28, s * 2.4, s * 0.15); }
    else if (k === 'ember') { x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.9); g.addColorStop(0, rgba(c2, 0.95)); g.addColorStop(0.4, rgba(c, 0.55)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 1.9, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'ice') { x.fillStyle = rgba(c, 0.5); x.strokeStyle = rgba(WH, 0.85); x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -s * 1.1); x.lineTo(s * 0.75, 0); x.lineTo(0, s * 1.1); x.lineTo(-s * 0.75, 0); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'flake') { x.strokeStyle = rgba(mix(c, WH, 0.5), 0.95); x.lineWidth = Math.max(0.6, s * 0.16); for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.stroke(); x.beginPath(); x.moveTo(s * 0.55, -s * 0.28); x.lineTo(s * 0.8, 0); x.lineTo(s * 0.55, s * 0.28); x.stroke(); x.rotate(Math.PI / 3); } }
    else if (k === 'shard') { var g2 = x.createLinearGradient(-s, 0, s * 1.3, 0); g2.addColorStop(0, rgba(c2, 0.85)); g2.addColorStop(1, rgba(mix(c, WH, 0.35), 0.9)); x.fillStyle = g2; x.beginPath(); x.moveTo(-s * 0.9, -s * 0.36); x.lineTo(s * 1.4, 0); x.lineTo(-s * 0.9, s * 0.36); x.closePath(); x.fill(); x.strokeStyle = rgba(WH, 0.6); x.lineWidth = 0.5; x.beginPath(); x.moveTo(-s * 0.9, -s * 0.36); x.lineTo(s * 1.4, 0); x.stroke(); }
    else if (k === 'drop') { var g3 = x.createRadialGradient(-s * 0.25, -s * 0.3, 0, 0, 0, s); g3.addColorStop(0, rgba(mix(c, WH, 0.65), 0.95)); g3.addColorStop(1, rgba(c, 0.9)); x.fillStyle = g3; x.beginPath(); x.ellipse(0, 0, s * 0.95, s * 0.7, 0, 0, TAU); x.fill(); }
    else if (k === 'petal') { x.fillStyle = rgba(mix(c, c2, 0.2), 0.92); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.9, s * 1.2, 0); x.quadraticCurveTo(0, s * 0.9, -s, 0); x.closePath(); x.fill(); x.strokeStyle = rgba(mix(c, WH, 0.5), 0.6); x.lineWidth = 0.5; x.beginPath(); x.moveTo(-s * 0.8, 0); x.lineTo(s, 0); x.stroke(); }
    else if (k === 'mote') { x.save(); x.globalCompositeOperation = 'lighter'; var g4 = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.5); g4.addColorStop(0, rgba(mix(c, WH, 0.35), 0.9)); g4.addColorStop(1, rgba(c, 0)); x.fillStyle = g4; x.beginPath(); x.arc(0, 0, s * 1.5, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'needle') { x.strokeStyle = rgba(c, 0.95); x.lineWidth = Math.max(0.7, s * 0.22); x.lineCap = 'round'; x.beginPath(); x.moveTo(-s * 1.3, 0); x.lineTo(s * 1.3, 0); x.stroke(); x.fillStyle = rgba(c2, 1); x.beginPath(); x.arc(s * 1.3, 0, s * 0.22, 0, TAU); x.fill(); }
    else if (k === 'frag') { x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.55), 1); x.strokeStyle = rgba(c, 0.85); x.lineWidth = 0.7; x.beginPath(); x.moveTo(-s, s * 0.2); x.lineTo(-s * 0.2, -s * 0.9); x.lineTo(s, -s * 0.1); x.lineTo(s * 0.3, s * 0.8); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'spark') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(mix(c, WH, 0.5), 0.95); x.lineWidth = Math.max(0.6, s * 0.2); x.beginPath(); x.moveTo(-s * 1.4, 0); x.lineTo(s * 1.4, 0); x.moveTo(0, -s * 1.4); x.lineTo(0, s * 1.4); x.stroke(); x.fillStyle = rgba(WH, 0.9); x.beginPath(); x.arc(0, 0, s * 0.3, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'slab') { x.fillStyle = rgba(c, 1); x.fillRect(-s * 1.1, -s * 0.38, s * 2.2, s * 0.76); x.strokeStyle = rgba(c2, 0.9); x.lineWidth = 0.6; x.beginPath(); x.moveTo(-s * 1.1, -s * 0.05); x.lineTo(s * 1.1, -s * 0.05); x.moveTo(-s * 1.1, s * 0.22); x.lineTo(s * 1.1, s * 0.22); x.stroke(); }
    else if (k === 'ribbon') { x.strokeStyle = rgba(c, 0.85); x.lineWidth = Math.max(0.8, s * 0.42); x.lineCap = 'round'; x.beginPath(); for (var j = 0; j <= 8; j++) { var u = j / 8; x.lineTo(-s * 1.6 + u * s * 3.2, Math.sin(u * 6 + (t || 0) * 4 + q * 6) * s * 0.5); } x.stroke(); }
    else if (k === 'arc') { x.strokeStyle = rgba(c, 0.95); x.lineWidth = Math.max(0.8, s * 0.3); x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, s, -0.9, 0.9); x.stroke(); x.strokeStyle = rgba(c2, 0.6); x.lineWidth = Math.max(0.5, s * 0.12); x.beginPath(); x.arc(0, 0, s * 0.8, -0.8, 0.8); x.stroke(); }
    x.restore();
  }
  function colAt(L, i, now, o) { if (L.o.rb) { var h = (i * 47 + now / 22) % 360; return hsl(h); } if (L.o.seq) { var u = (Math.sin(now / 520 - i * 0.7) + 1) / 2; return mix(L.col, L.hi, u); } return i % 3 === 2 ? L.col2 : L.col; }
  function hsl(h) { var a = (h % 360) / 60, c = 200, x2 = c * (1 - Math.abs(a % 2 - 1)), r = 0, g = 0, b = 0; if (a < 1) { r = c; g = x2; } else if (a < 2) { r = x2; g = c; } else if (a < 3) { g = c; b = x2; } else if (a < 4) { g = x2; b = c; } else if (a < 5) { r = x2; b = c; } else { r = c; b = x2; } return [r + 55, g + 55, b + 55]; }
  function occl(x, cx, cy, r) { x.beginPath(); x.rect(cx - 600, cy - 600, 1200, 1200); x.arc(cx, cy, r, 0, TAU, true); x.clip('evenodd'); }

  // ---------- crowns ----------
  function crownPiece(x, L, kind, len, w, i, e, now, rr) {
    var c = L.col, c2 = L.col2, hi = L.hi, q = (i * 0.618 + L.q) % 1;
    if (kind === 'shards' || kind === 'icepoints' || kind === 'crystals' || kind === 'facets') {
      var ice = kind === 'icepoints', cr = kind === 'crystals', fc = kind === 'facets', lw = cr ? w * 1.15 : w;
      var g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, rgba(c2, ice || fc ? 0.55 : 1)); g.addColorStop(1, rgba(ice ? mix(c, WH, 0.7) : cr || fc ? mix(c, WH, 0.4) : hi, ice || fc ? 0.8 : 1)); x.fillStyle = g; x.strokeStyle = rgba(ice || fc ? WH : hi, 0.75); x.lineWidth = 0.7;
      x.beginPath(); if (cr) { x.moveTo(0, -lw * 0.5); x.lineTo(len * 0.78, -lw * 0.5); x.lineTo(len, 0); x.lineTo(len * 0.78, lw * 0.5); x.lineTo(0, lw * 0.5); } else if (fc) { x.moveTo(0, -lw * 0.6); x.lineTo(len * 0.5, -lw * 0.9); x.lineTo(len, 0); x.lineTo(len * 0.5, lw * 0.9); x.lineTo(0, lw * 0.6); } else { x.moveTo(0, -lw * 0.55); x.lineTo(len, (q - 0.5) * lw * 0.4); x.lineTo(0, lw * 0.55); } x.closePath(); x.fill(); x.stroke();
      if (cr || fc) { x.beginPath(); x.moveTo(len * 0.1, 0); x.lineTo(len * 0.92, 0); x.stroke(); }
    } else if (kind === 'plates') {
      x.fillStyle = rgba(i % 2 ? c2 : c, 1); x.strokeStyle = rgba(hi, 0.8); x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -w * 0.9); x.lineTo(len * 0.8, -w * 0.7); x.lineTo(len, -w * 0.3); x.lineTo(len, w * 0.3); x.lineTo(len * 0.8, w * 0.7); x.lineTo(0, w * 0.9); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(len * 0.35, -w * 0.75); x.lineTo(len * 0.35, w * 0.75); x.stroke();
    } else if (kind === 'ridge') {
      x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.35), 1); x.strokeStyle = rgba(mix(c, hi, 0.4), 0.9); x.lineWidth = 0.9; x.beginPath(); x.moveTo(0, -w * 0.7); x.lineTo(len * 0.4, -w * 0.5); x.lineTo(len * 0.55, -w * 0.12); x.lineTo(len, 0); x.lineTo(len * 0.5, w * 0.2); x.lineTo(len * 0.35, w * 0.6); x.lineTo(0, w * 0.7); x.closePath(); x.fill(); x.stroke(); pc(x.save() || x, 'ember', w * 0.5, hi, hi, 0, 0); x.restore(); x.save(); x.translate(len, 0); pc(x, 'ember', w * 0.45, c, hi, 0, 0); x.restore();
    } else if (kind === 'branch') {
      x.strokeStyle = rgba(L.fr ? mix(c, WH, 0.55) : c, 0.95); x.lineWidth = Math.max(1, w * 0.3); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.58, 0); x.stroke(); [-1, 1].forEach(function (sg) { x.beginPath(); x.moveTo(len * 0.5, 0); x.lineTo(len * 0.5 + len * 0.42 * Math.cos(0.65), sg * len * 0.42 * Math.sin(0.65)); x.stroke(); }); x.lineWidth = Math.max(0.7, w * 0.16); x.beginPath(); x.moveTo(len * 0.25, 0); x.lineTo(len * 0.25 + len * 0.2, -w * 0.9); x.moveTo(len * 0.25, 0); x.lineTo(len * 0.25 + len * 0.2, w * 0.9); x.stroke();
      [[len * 0.58, 0], [len * 0.5 + len * 0.42 * 0.8, -len * 0.42 * 0.6], [len * 0.5 + len * 0.42 * 0.8, len * 0.42 * 0.6]].forEach(function (p) { x.save(); x.translate(p[0], p[1]); pc(x, L.fr ? 'flake' : 'mote', w * 0.38, c, hi, i, q, now / 1000); x.restore(); });
    } else if (kind === 'wind') {
      x.fillStyle = rgba(i % 2 ? c2 : c, 1); x.strokeStyle = rgba(hi, 0.55); x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -w * 0.8); x.quadraticCurveTo(len * 0.3, -w * 0.9, len * 0.45, -w * 0.45); x.lineTo(len * 0.62, -w * 0.5); x.quadraticCurveTo(len * 0.95, -w * 0.2, len, 0); x.quadraticCurveTo(len * 0.9, w * 0.3, len * 0.6, w * 0.35); x.lineTo(len * 0.42, w * 0.55); x.quadraticCurveTo(len * 0.3, w * 0.9, 0, w * 0.8); x.closePath(); x.fill(); x.stroke();
    } else if (kind === 'petals') {
      var g5 = x.createLinearGradient(0, 0, len, 0); g5.addColorStop(0, rgba(c2, 0.95)); g5.addColorStop(1, rgba(mix(c, WH, 0.45), 0.95)); x.fillStyle = g5; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -w * 1.5, len, 0); x.quadraticCurveTo(len * 0.5, w * 1.5, 0, 0); x.fill(); x.strokeStyle = rgba(hi, 0.55); x.lineWidth = 0.6; x.beginPath(); x.moveTo(len * 0.05, 0); x.lineTo(len * 0.9, 0); x.stroke();
    } else if (kind === 'ribbons') {
      x.strokeStyle = rgba(i % 2 ? hi : c, 0.85); x.lineWidth = Math.max(1, w * 0.5); x.lineCap = 'round'; x.beginPath(); for (var j = 0; j <= 10; j++) { var u = j / 10; x.lineTo(u * len, Math.sin(u * 5 + now / 380 + i) * w * 0.9 * u); } x.stroke();
    } else if (kind === 'spires') {
      var ln = len * (i % 2 ? 0.8 : 1.25); x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.55), 1); x.strokeStyle = rgba(c, 0.9); x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -w * 0.4); x.lineTo(ln, 0); x.lineTo(0, w * 0.4); x.closePath(); x.fill(); x.stroke(); x.save(); x.translate(ln, 0); pc(x, 'mote', w * 0.4, hi, hi, 0, 0); x.restore();
    } else if (kind === 'rays') {
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, 0.9); x.lineWidth = Math.max(1, w * 0.3); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * (0.85 + 0.15 * Math.sin(now / 240 + i)), 0); x.stroke(); x.restore(); x.save(); x.translate(len, 0); pc(x, 'spark', w * 0.55, c, hi, 0, 0); x.restore();
    }
  }
  function crownArches(x, L, rr, e, now, cx, cy) {
    var n = 2 + (L.cn > 6 ? 1 : 0), j; x.lineCap = 'round';
    for (j = 0; j < n; j++) { var ee = ease(e * 1.4 - j * 0.25); if (ee <= 0) continue; var R2 = rr * (1.25 + 0.24 * j), a0 = -Math.PI * 0.86, a1 = -Math.PI * 0.14; x.strokeStyle = rgba(j % 2 ? L.hi : L.col, 0.9 * ee); x.lineWidth = Math.max(1, rr * (0.1 - 0.02 * j)); x.beginPath(); x.arc(cx, cy, R2, a0, a0 + (a1 - a0) * ee); x.stroke(); x.strokeStyle = rgba(L.col2, 0.8 * ee); x.lineWidth = Math.max(0.6, rr * 0.03); x.beginPath(); x.arc(cx, cy, R2 - rr * 0.07, a0, a0 + (a1 - a0) * ee); x.stroke();
      var t0 = a0 + (a1 - a0) * ee; x.fillStyle = rgba(L.hi, 0.95 * ee); x.beginPath(); x.arc(cx + Math.cos(t0) * R2, cy + Math.sin(t0) * R2, Math.max(1, rr * 0.07), 0, TAU); x.fill(); }
  }

  // ---------- shocks ----------
  function drawShock(x, L, s, now, rr) {
    var p = (now - s.t0) / s.d; if (p < 0 || p >= 1) return false; var e = ease(p), a = (1 - p) * (1 - p) * 0.95, R = rr * (0.5 + 2.6 * e) * (s.big || 1), c = L.col, hi = L.hi, i, N = 14, kind = L.sh;
    x.save(); x.translate(s.x, s.y); x.lineCap = 'round';
    if (kind === 'frost') { x.strokeStyle = rgba(hi, a * 0.8); x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < 6; i++) { var an = i * Math.PI / 3 + s.a; x.beginPath(); x.moveTo(Math.cos(an) * R * 0.25, Math.sin(an) * R * 0.25); x.lineTo(Math.cos(an) * R * 0.9, Math.sin(an) * R * 0.9); x.stroke(); var bx = Math.cos(an) * R * 0.6, by = Math.sin(an) * R * 0.6; [-1, 1].forEach(function (sg) { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(an + sg * 0.8) * R * 0.2, by + Math.sin(an + sg * 0.8) * R * 0.2); x.stroke(); }); } }
    else if (kind === 'facet') { x.strokeStyle = rgba(hi, a); x.lineWidth = 1.2; x.beginPath(); for (i = 0; i <= 6; i++) { var an2 = i * TAU / 6 + s.a; x.lineTo(Math.cos(an2) * R, Math.sin(an2) * R); } x.stroke(); x.fillStyle = rgba(WH, a); for (i = 0; i < 6; i++) { var an3 = i * TAU / 6 + s.a; x.beginPath(); x.arc(Math.cos(an3) * R, Math.sin(an3) * R, 1.6 * (1 - p) + 0.4, 0, TAU); x.fill(); } }
    else if (kind === 'spark') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, a); x.lineWidth = 1.1; for (i = 0; i < 12; i++) { var an4 = i * TAU / 12 + s.a, r0 = R * 0.7, r1 = R * (0.95 + 0.25 * ((i * 7) % 3) / 2); x.beginPath(); x.moveTo(Math.cos(an4) * r0, Math.sin(an4) * r0); x.lineTo(Math.cos(an4) * r1, Math.sin(an4) * r1); x.stroke(); } x.strokeStyle = rgba(c, a * 0.6); x.beginPath(); x.arc(0, 0, R * 0.8, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, R * 0.55, 0, TAU); x.stroke(); x.restore(); }
    else if (kind === 'ember') { x.strokeStyle = rgba(c, a * 0.7); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < 10; i++) { var an5 = i * TAU / 10 + s.a, rv = R * (0.8 + 0.3 * ((i * 5) % 3) / 2); x.save(); x.translate(Math.cos(an5) * rv, Math.sin(an5) * rv - 14 * p); pc(x, 'ember', 1.6 * (1 - p) + 0.4, c, hi, 0, 0); x.restore(); } }
    else if (kind === 'leaf' || kind === 'petal') { x.strokeStyle = rgba(c, a * 0.4); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R * 0.8, 0, TAU); x.stroke(); for (i = 0; i < 9; i++) { var an6 = i * TAU / 9 + s.a + p * 1.6, rv2 = R * (0.55 + 0.45 * e); x.save(); x.translate(Math.cos(an6) * rv2, Math.sin(an6) * rv2); x.globalAlpha = a; pc(x, kind === 'petal' ? 'petal' : (i % 2 ? 'mote' : 'needle'), 2.6 * (1 - p * 0.4), c, hi, an6 + p * 3, 0.5); x.restore(); } }
    else if (kind === 'wave') { x.strokeStyle = rgba(hi, a); x.lineWidth = 1.6; x.beginPath(); for (i = 0; i <= 40; i++) { var an7 = i / 40 * TAU, rv3 = R * (1 + 0.07 * Math.sin(an7 * 6 + p * 9 + s.a)); x.lineTo(Math.cos(an7) * rv3, Math.sin(an7) * rv3); } x.stroke(); x.strokeStyle = rgba(c, a * 0.6); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R * 0.82, 0, TAU); x.stroke(); }
    else if (kind === 'inward') { var Rr = rr * (3 - 2.2 * ease(Math.min(1, p * 2))) * (p > 0.5 ? 1 : 1); x.strokeStyle = rgba([6, 8, 20], 0.9 * (1 - p)); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, p < 0.5 ? Rr : R, 0, TAU); x.stroke(); x.strokeStyle = rgba(hi, a); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, p < 0.5 ? Rr : R, 0, TAU); x.stroke(); }
    else if (kind === 'channel' || kind === 'vein') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, a); x.lineWidth = 1.2; for (i = 0; i < 9; i++) { var an8 = i * TAU / 9 + s.a; x.beginPath(); x.moveTo(Math.cos(an8) * R * 0.2, Math.sin(an8) * R * 0.2); x.lineTo(Math.cos(an8 + 0.15) * R * 0.55, Math.sin(an8 + 0.15) * R * 0.55); x.lineTo(Math.cos(an8) * R * 0.95, Math.sin(an8) * R * 0.95); x.stroke(); } x.strokeStyle = rgba(c, a * 0.5); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.restore(); }
    else { x.strokeStyle = rgba(c, a * 0.55); x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < N; i++) { var an9 = i * TAU / N + s.a, rv4 = R * (0.85 + 0.2 * ((i * 3) % 4) / 3); x.save(); x.translate(Math.cos(an9) * rv4, Math.sin(an9) * rv4); x.globalAlpha = a; pc(x, L.pk[i % L.pk.length], 1.7 * (1 - p * 0.5), i % 2 ? L.col2 : c, L.hi, an9, 0.5); x.restore(); } }
    x.restore(); return true;
  }

  // ---------- instance ----------
  function Inst() { this.k = { tr: 0, ring: 0, sw: 0, cp: 0, hum: 0, cr: 0, gd: 0 }; this.born = {}; this.P = []; this.S = []; this.hist = []; this.last = 0; this.prev = -1; this.up = null; this.acc = 0; this.init = 0; this.ups = []; this.shAt = 0; }
  // R440: a look can bring its own tiers (hubTierOwn, one file per look). On a phone without the 3D looks the shared parts below stay.
  function own(id) { var G = W.hubGL, q = W.hubTierOwn && W.hubTierOwn[id]; return q && G && G.on() && !G.slow && !G.errors[id] ? q : null; }
  Inst.prototype.shock = function (px, py, nx, ny, big) { var n = performance.now(); if (n - this.shAt < 220) return; this.shAt = n; this.S.push({ x: px, y: py, t0: n, d: 1100, a: Math.atan2(ny, nx), big: big || 1 }); if (this.S.length > 4) this.S.shift(); };
  Inst.prototype.replay = function (T) { var map = ['', 'tr', 'ring', 'sw', 'cp', 'hum', 'sw', 'cr', 'gd'], n = map[T]; if (n) { this.k[n] = 0; } this.up = { t0: performance.now(), T: T }; if (T === 6) this.shAt = 0; };
  Inst.prototype.draw = function (x, o) {
    var now = o.now || performance.now(), L = lang(o.id), T = o.T | 0, rr = o.rr, u = rr / 22, cx = o.cx, cy = o.cy, k = this.k, ln = o.lean != null ? o.lean : lean(), vis = o.vis == null ? 1 : o.vis;
    var dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.016; this.last = now; if (vis < 0.15) return;
    var ow = own(o.id); if (ow) { if (this.prev >= 0 && T > this.prev) this.up = { t0: now, T: T }; this.prev = T; this.init = 0; this.P.length = 0; this.demo = this !== LIVE; ow.draw(this, x, o, now); return; }
    if (this.prev < 0) this.prev = T; if (T !== this.prev) { if (T > this.prev) this.up = { t0: now, T: T }; this.prev = T; }
    var tg = { tr: T >= 1, ring: T >= 2, sw: T >= 3, cp: T >= 4, hum: T >= 5, cr: T >= 7, gd: T >= 8 }, n;
    for (n in tg) { var g = tg[n] ? 1 : 0; if (!this.init) { k[n] = g; this.born[n] = now - 9000; continue; } if (g && k[n] < 0.004) this.born[n] = now; k[n] += (g - k[n]) * Math.min(1, dt * (g ? 3.2 : 4.5)); if (!g && k[n] < 0.004) k[n] = 0; } this.init = 1;
    var vx = o.vx || 0, vy = o.vy || 0, spd = Math.hypot(vx, vy), pulse = L.o.pulse ? 1 + 0.1 * Math.sin(now / 330) : 1;
    var h = this.hist, lh = h[h.length - 1]; if (!lh || Math.hypot(cx - lh.x, cy - lh.y) > 0.6) h.push({ x: cx, y: cy, t: now }); while (h.length && now - h[0].t > 700) h.shift(); if (lh && Math.hypot(cx - lh.x, cy - lh.y) > 160) h.length = 0;
    x.save();
    // T8 halo (behind everything)
    if (k.gd > 0.01) { var hg = x.createRadialGradient(cx, cy, rr * 0.6, cx, cy, rr * 2.7); hg.addColorStop(0, rgba(L.hi, 0.3 * k.gd * (0.85 + 0.15 * Math.sin(now / 200)))); hg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = hg; x.beginPath(); x.arc(cx, cy, rr * 2.7, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    // T3 swell: steadier glow + glints on the surface
    if (k.sw > 0.01) { var sg = x.createRadialGradient(cx, cy, rr * 0.7, cx, cy, rr * 1.9); sg.addColorStop(0, rgba(L.col, 0.22 * k.sw)); sg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, rr * 1.9, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; if (!ln) for (var gi = 0; gi < 4; gi++) { var ga = now / 1500 * L.dir + gi * 1.57 + L.off, gp = 0.5 + 0.5 * Math.sin(now / 420 + gi * 2); x.save(); x.translate(cx + Math.cos(ga) * rr * 0.72, cy + Math.sin(ga) * rr * 0.72); x.globalAlpha = k.sw * gp; pc(x, 'spark', 1.4 * u, L.hi, L.hi, 0, 0); x.restore(); } }
    // T5: two coordinated layers (core pulse + rim sweep) and an inner ring every beat
    if (k.hum > 0.01) { var pf = L.o.pulse ? 330 : 520, pa = 0.5 + 0.5 * Math.sin(now / pf * 2); var cg = x.createRadialGradient(cx, cy, 0, cx, cy, rr * 1.2); cg.addColorStop(0, rgba(L.hi, 0.28 * k.hum * pa)); cg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, rr * 1.2, 0, TAU); x.fill();
      var sw0 = -now / 1100 * L.dir; x.lineWidth = Math.max(1, 1.7 * u); x.lineCap = 'round'; x.strokeStyle = rgba(L.hi, 0.85 * k.hum); for (var si = 0; si < 2; si++) { x.beginPath(); x.arc(cx, cy, rr * 1.06, sw0 + si * Math.PI, sw0 + si * Math.PI + 1.15); x.stroke(); }
      var bp = ((now / 1700) % 1); x.strokeStyle = rgba(L.col, 0.5 * k.hum * (1 - bp)); x.lineWidth = Math.max(0.8, 1.2 * u); x.beginPath(); x.arc(cx, cy, rr * (1 + 0.55 * bp), 0, TAU); x.stroke(); x.globalCompositeOperation = 'source-over'; }
    // T2 ring: back half (hidden behind the rock)
    var ringN = ln ? Math.max(6, L.rn >> 1) : L.rn, ringPieces = [];
    if (k.ring > 0.01) { var ee = ease(k.ring), A0 = rr * L.rs * (0.62 + 0.38 * ee) * pulse, B0 = A0 * 0.34, ct = Math.cos(L.tilt), st = Math.sin(L.tilt); for (var ri = 0; ri < ringN; ri++) { var rq = (ri * 0.7548 + L.q) % 1, ang = ri / ringN * TAU + now / 1000 * 0.55 * L.dir * (0.8 + 0.4 * rq), ex = Math.cos(ang) * A0, ey = Math.sin(ang) * B0, dep = Math.sin(ang); ringPieces.push({ x: cx + ex * ct - ey * st, y: cy + ex * st + ey * ct, dep: dep, ang: ang, rq: rq, i: ri }); }
      x.save(); occl(x, cx, cy, rr * 0.97); ringPieces.forEach(function (p) { if (p.dep >= 0) return; x.save(); x.translate(p.x, p.y); x.globalAlpha = 0.55 * k.ring; pc(x, L.pk[p.i % L.pk.length], (1.2 + p.rq * 1.5) * u * L.sz * 0.85, colAt(L, p.i, now), L.col2, p.ang + p.i, p.rq, now / 1000); x.restore(); }); x.restore(); }
    // T4 companion: a small copy of the SAME look (back or front of the rock)
    var cp = null; if (k.cp > 0.01) { var ce = ease(k.cp), ca = now / 1000 * L.cw * L.dir + L.c0, CA = rr * 2.45 * pulse, CB = CA * 0.4, ctl = L.ct, ox = Math.cos(ca) * CA, oy = Math.sin(ca) * CB, px2 = cx + (ox * Math.cos(ctl) - oy * Math.sin(ctl)) * ce, py2 = cy + (ox * Math.sin(ctl) + oy * Math.cos(ctl)) * ce, dep2 = Math.sin(ca), csz = rr * 0.36 * L.cs * (0.9 + 0.12 * dep2) * (0.3 + 0.7 * ce); cp = { x: px2, y: py2, s: csz, dep: dep2, a: ca, e: ce };
      for (var tj = 6; tj >= 1; tj--) { var tq = ca - tj * 0.13 * L.dir, tx = Math.cos(tq) * CA, ty = Math.sin(tq) * CB; x.fillStyle = rgba(L.col, 0.3 * (1 - tj / 7) * k.cp); x.beginPath(); x.arc(cx + (tx * Math.cos(ctl) - ty * Math.sin(ctl)) * ce, cy + (tx * Math.sin(ctl) + ty * Math.cos(ctl)) * ce, Math.max(0.6, csz * 0.2 * (1 - tj / 8)), 0, TAU); x.fill(); }
      if (ce < 0.97) { for (var fi = 0; fi < 7; fi++) { var fa = fi * 0.9 + L.off, fp = ease((ce * 1.2) - fi * 0.04), fx = cx + Math.cos(fa) * rr * 0.95 * (1 - fp) + (px2 - cx) * fp, fy = cy + Math.sin(fa) * rr * 0.95 * (1 - fp) + (py2 - cy) * fp; x.save(); x.translate(fx, fy); x.globalAlpha = (1 - ce) * 0.9; pc(x, L.pk[fi % L.pk.length], 1.8 * u, L.col, L.col2, fa, 0.4); x.restore(); } }
      if (dep2 < 0) { x.save(); occl(x, cx, cy, rr * 0.97); this.paintComp(x, o, cp, now); x.restore(); } }
    // T2 ring: front half
    if (k.ring > 0.01) ringPieces.forEach(function (p) { if (p.dep < 0) return; x.save(); x.translate(p.x, p.y); x.globalAlpha = (0.7 + 0.3 * p.dep) * k.ring; pc(x, L.pk[p.i % L.pk.length], (1.2 + p.rq * 1.5) * u * L.sz * (1 + 0.15 * p.dep), colAt(L, p.i, now), L.col2, p.ang + p.i, p.rq, now / 1000); x.restore(); });
    if (cp && cp.dep >= 0) this.paintComp(x, o, cp, now);
    // T7 crown: grows piece by piece, anchored above the rock
    if (k.cr > 0.01) { var cb = now - (this.born.cr || now), kind = L.cr; if (kind === 'arches' || L.o.arch) crownArches(x, L, rr, Math.min(1, cb / 1100) * k.cr, now, cx, cy);
      if (kind !== 'arches') { var cn = ln ? Math.max(4, L.cn - 2) : L.cn, spread = L.csp; for (var ci = 0; ci < cn; ci++) { var ce2 = ease(cb / 1000 * 1.1 - ci * 0.12) * k.cr; if (ce2 <= 0.01) continue; var cq = (ci * 0.618 + L.q) % 1, cang = -Math.PI / 2 + (ci - (cn - 1) / 2) * spread + 0.05 * Math.sin(now / 700 + ci), cbr = rr * (1.0 + 0.1 * ce2), clen = rr * (0.46 + 0.44 * cq) * (L.o.crowned ? 1.15 : 1) * (kind === 'crystals' || kind === 'spires' || kind === 'icepoints' ? 1.2 : kind === 'plates' || kind === 'wind' ? 0.8 : 1) * ce2, cw2 = rr * (kind === 'plates' || kind === 'wind' ? 0.34 : 0.17) * (0.85 + 0.3 * cq);
          x.save(); x.translate(cx + Math.cos(cang) * cbr, cy + Math.sin(cang) * cbr); x.rotate(cang); x.globalAlpha = Math.min(1, ce2 * 1.3); crownPiece(x, L, kind, clen, cw2, ci, ce2, now, rr); x.restore(); } } }
    // T1 trail pieces from the material (and the T8 full trail)
    if (k.tr > 0.01) { var maxP = ln ? 16 : 44, rate = k.tr * (12 + 3 * T) * (spd > 40 ? 1.7 : 0.75) * (ln ? 0.5 : 1) * (T >= 8 ? 1.6 : 1); this.acc += rate * dt; while (this.acc >= 1 && this.P.length < maxP) { this.acc -= 1; var pq = Math.random(), pa2 = spd > 40 ? Math.atan2(-vy, -vx) + (pq - 0.5) * 1.3 : (L.g < 0 ? -Math.PI / 2 : Math.PI / 2) + (pq - 0.5) * 2.4; this.P.push({ x: cx + Math.cos(pa2) * rr * 0.9, y: cy + Math.sin(pa2) * rr * 0.9, vx: Math.cos(pa2) * 16 * u + (Math.random() - 0.5) * 10 * u, vy: Math.sin(pa2) * 16 * u, t0: now, life: 650 + Math.random() * 550, k: Math.floor(Math.random() * 9), s: (0.9 + Math.random() * 1.5) * u * L.sz, a: Math.random() * TAU, q: pq }); } if (this.acc > 3) this.acc = 0; }
    if (T >= 8 && k.gd > 0.05 && h.length > 3 && spd > 30) { x.save(); x.globalCompositeOperation = 'lighter'; for (var hi2 = 0; hi2 < h.length - 1; hi2 += 2) { var hp = h[hi2], hu = (now - hp.t) / 700; if (hu >= 1) continue; x.fillStyle = rgba(L.o.rb ? hsl(hi2 * 40 + now / 20) : L.hi, 0.35 * (1 - hu) * k.gd); x.beginPath(); x.arc(hp.x, hp.y, rr * 0.5 * (1 - hu * 0.7), 0, TAU); x.fill(); } x.restore(); }
    var self = this; this.P = this.P.filter(function (p) { var au = (now - p.t0) / p.life; if (au >= 1) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += L.g * 30 * u * dt; x.save(); x.translate(p.x, p.y); x.globalAlpha = Math.pow(1 - au, 1.2) * 0.95; pc(x, L.pk[p.k % L.pk.length], p.s * (1 - au * 0.35), L.o.rb ? hsl(p.k * 40 + now / 20) : p.k % 3 === 2 ? L.col2 : L.col, L.hi, p.a + au * 3, p.q, now / 1000); x.restore(); return true; });
    // T6 shocks (at the real contact)
    this.S = this.S.filter(function (s) { return drawShock(x, L, s, now, rr); });
    // tier-up: pieces of the look gather onto the rock
    if (this.up) { var uu = (now - this.up.t0) / 750; if (uu >= 1) this.up = null; else { var un = ln ? 6 : 10; for (var ui = 0; ui < un; ui++) { var ua = ui / un * TAU + L.off, ur = rr * (3.1 - 2.2 * ease(uu)); x.save(); x.translate(cx + Math.cos(ua) * ur, cy + Math.sin(ua) * ur); x.globalAlpha = Math.sin(uu * Math.PI) * 0.95; pc(x, L.pk[ui % L.pk.length], 1.9 * u, L.col, L.hi, ua + uu * 4, 0.5, now / 1000); x.restore(); } } }
    x.restore();
  };
  Inst.prototype.paintComp = function (x, o, cp, now) {
    var it = itemOf(o.id), L = lang(o.id); if (!it) return; try { x.save(); A.paint(x, it, cp.x, cp.y, cp.s, now / 1000 + L.q * 7, { rot: cp.a * 0.7, react: 0, T: 0, comp: 1, c: it.c }); x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };

  // ---------- live asteroid ----------
  var LIVE = new Inst(), liveId = '', liveAt = 0;
  function liveItem() { var n = performance.now(); if (n - liveAt > 400) { liveAt = n; try { liveId = (H() && H().eqId('ast')) || 'def_ast'; } catch (e) { liveId = 'def_ast'; } } return liveId; }
  function liveT() { try { return W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() | 0 : 0; } catch (e) { return 0; } }
  var HOOK = { px: 0, py: 0 };
  function live(x, o) { try { o.id = liveItem(); LIVE.draw(x, o); return true; } catch (e) { return false; } }
  function shockAuto(ax, ay, rr, vx, vy) { var sp = Math.hypot(vx, vy) || 0, nx = sp > 30 ? vx / sp : 0, ny = sp > 30 ? vy / sp : -1; LIVE.shock(ax + nx * rr * 0.95, ay + ny * rr * 0.95, nx, ny, 1); }
  // real contact point (script-146 calls this from the hit hook)
  function contact(kind, tier, launch, px, py) { try { if (kind !== 'ast' || liveT() < 6 || px == null || launch) return; var n = performance.now(); if (tier < 1) return; var a = W.hubR269a && W.hubR269a.pos ? W.hubR269a.pos() : null; var cx = a ? a.x : px, cy = a ? a.y : py; LIVE.shock(px, py, px - cx, py - cy, 1); } catch (e) {} }
  function hiCol(C, T) { if (T < 8) return C; var L = lang(liveItem()); return { t2: L.hi, t3: C.t3, t4: mix(L.hi, WH, 0.45).map(Math.round), g2: mix(L.hi, WH, 0.7).map(Math.round) }; }

  // ---------- sounds: one soft material sound for hum and tier-up, follows the sound setting ----------
  var au = null, sndAt = 0;
  function soundOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false && c.sound !== 0; } catch (e) { return true; } }
  function tone(L, T, v, up) {
    var n = performance.now(); if (n - sndAt < 400 || !soundOn()) return; sndAt = n;
    try { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return; au = au || new AC(); if (au.state === 'suspended') au.resume(); var t0 = au.currentTime, hm = L.hm, g = au.createGain(), f0 = hm === 'rumble' ? 70 : hm === 'ring' ? 150 : hm === 'air' ? 880 : hm === 'chime' ? 660 : hm === 'sub' ? 52 : 220, dur = up ? 0.7 : 0.55, vol = (0.014 + 0.004 * Math.min(8, T)) * (0.6 + 0.4 * (v || 0));
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); g.connect(au.destination);
      if (hm === 'rumble' || hm === 'air') { var b = au.createBuffer(1, Math.floor(au.sampleRate * dur), au.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1); var s = au.createBufferSource(); s.buffer = b; var f = au.createBiquadFilter(); f.type = hm === 'rumble' ? 'lowpass' : 'highpass'; f.frequency.value = hm === 'rumble' ? f0 * 3 : f0 * 3; s.connect(f); f.connect(g); s.start(t0); }
      else { var o1 = au.createOscillator(); o1.type = hm === 'sub' ? 'sine' : hm === 'soft' ? 'triangle' : 'sine'; o1.frequency.value = f0 * (up ? 1.25 : 1); o1.connect(g); o1.start(t0); o1.stop(t0 + dur + 0.05); if (hm === 'ring' || hm === 'chime') { var o2 = au.createOscillator(); o2.type = 'sine'; o2.frequency.value = f0 * (hm === 'ring' ? 2.76 : 1.5); var g2 = au.createGain(); g2.gain.value = 0.5; o2.connect(g2); g2.connect(g); o2.start(t0); o2.stop(t0 + dur + 0.05); } } } catch (e) {}
  }
  function hum(T, v) { tone(lang(liveItem()), T, v, false); }
  function upSnd(T) { tone(lang(liveItem()), T, 1, true); }
  function upLive(T) { LIVE.up = { t0: performance.now(), T: T }; upSnd(T); }

  // ---------- moonlet / rocket / portal tier accents (they wear the same tier language in their own shape) ----------
  var PAINT0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    PAINT0.apply(this, arguments); o = o || {};
    try {
      var T = o.T | 0; if (!item || T < 1 || o.comp) return;
      if (item.s === 'mlt') mltAccent(x, item, cx, cy, size, t, T, o); else if (item.s === 'ast' && o.tierOverlay) { /* drawn by the engine */ }
    } catch (e) {}
  };
  function mltAccent(x, item, cx, cy, r, t, T, o) {
    var L = lang(item.id), n = lean() ? 3 : 5, now = t * 1000;
    x.save();
    if (T >= 3) { var g = x.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.2); g.addColorStop(0, rgba(L.col, 0.22 + (T >= 8 ? 0.15 : 0))); g.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.2, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    if (T >= 2) for (var i = 0; i < n; i++) { var a = t * 1.1 * L.dir + i / n * TAU, rd = r * (1.8 + 0.25 * Math.sin(t + i)), px = cx + Math.cos(a) * rd, py = cy + Math.sin(a) * rd * 0.5; x.save(); x.translate(px, py); pc(x, L.pk[i % L.pk.length], Math.max(0.7, r * 0.11), L.col, L.col2, a, 0.5, t); x.restore(); }
    if (T >= 4) { var ca = t * 1.6 * L.dir + L.c0, cpx = cx + Math.cos(ca) * r * 2.7, cpy = cy + Math.sin(ca) * r * 1.2; x.save(); x.translate(cpx, cpy); pc(x, L.pk[0], Math.max(1, r * 0.2), L.col, L.hi, ca, 0.5, t); x.restore(); }
    if (T >= 5) { x.strokeStyle = rgba(L.hi, 0.55); x.lineWidth = Math.max(0.6, r * 0.1); x.beginPath(); x.arc(cx, cy, r * (1.25 + 0.12 * Math.sin(t * 3)), t, t + 1.3); x.stroke(); }
    if (T >= 6 && o.react > 0.15) { x.strokeStyle = rgba(L.hi, o.react * 0.8); x.lineWidth = Math.max(0.7, r * 0.12); x.beginPath(); x.arc(cx, cy, r * (1.4 + 1.6 * (1 - o.react)), 0, TAU); x.stroke(); }
    if (T >= 7) for (var j = 0; j < 3; j++) { var ja = -Math.PI / 2 + (j - 1) * 0.5; x.save(); x.translate(cx + Math.cos(ja) * r * 1.05, cy + Math.sin(ja) * r * 1.05); x.rotate(ja); crownPiece(x, L, L.cr === 'arches' ? 'shards' : L.cr, r * 0.7, r * 0.2, j, 1, now, r); x.restore(); }
    if (T >= 8) { x.globalCompositeOperation = 'lighter'; x.fillStyle = rgba(L.hi, 0.2); x.beginPath(); x.arc(cx, cy, r * 1.5, 0, TAU); x.fill(); }
    x.restore();
  }
  var FL0 = A.flame, TR0 = A.trail;
  A.flame = function (x, id, fl, t, o) {
    FL0.apply(this, arguments); var T = o && o.T | 0; if (T < 3) return;
    try { var L = lang(id); x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createRadialGradient(23, 72, 0, 23, 72, 14 + T); g.addColorStop(0, rgba(L.hi, 0.5)); g.addColorStop(1, rgba(L.col, 0)); x.fillStyle = g; x.beginPath(); x.arc(23, 72, 14 + T, 0, TAU); x.fill();
      if (T >= 5) { var pa = 0.5 + 0.5 * Math.sin(t * 5); [[4, 77], [42, 77]].forEach(function (p) { x.fillStyle = rgba(L.hi, 0.35 + 0.4 * pa); x.beginPath(); x.arc(p[0], p[1], 2.4, 0, TAU); x.fill(); }); }
      if (T >= 6) { var rp = (t * 0.9) % 1; x.strokeStyle = rgba(L.hi, 0.6 * (1 - rp)); x.lineWidth = 1.2; x.beginPath(); x.ellipse(23, 74, 6 + 10 * rp, 2 + 3 * rp, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };
  A.trail = function (x, id, pts, t, Hh, o) {
    var T = o && o.T | 0; if (T >= 8 && pts && pts.length > 3) { try { var L = lang(id); x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(L.hi, 0.18); x.lineWidth = Hh * 0.16; x.lineCap = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke(); x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} } }
    return TR0.apply(this, arguments);
  };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments); T = T | 0; if (T < 1) return r;
    try { var L = lang(id), col = Array.isArray(c) ? c : L.col, hi = mix(col, WH, 0.55), n = lean() ? 4 : 7, i; x.save(); x.globalCompositeOperation = 'lighter';
      if (T >= 2) for (i = 0; i < n; i++) { var a = t * 0.9 * L.dir + i / n * TAU; x.fillStyle = rgba(hi, 0.8); x.beginPath(); x.arc(Math.cos(a) * L0 * 1.04, Math.sin(a) * th * 1.1, 1.5 + (T >= 4 ? 0.5 : 0), 0, TAU); x.fill(); }
      if (T >= 4) { x.strokeStyle = rgba(col, 0.3); x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, L0 * 1.1, th * 1.22, 0, 0, TAU); x.stroke(); }
      if (T >= 6) [-1, 1].forEach(function (sg) { var g = x.createRadialGradient(sg * L0, 0, 0, sg * L0, 0, th * 1.4); g.addColorStop(0, rgba(hi, 0.6)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(sg * L0, 0, th * 1.4, 0, TAU); x.fill(); });
      if (T >= 8) { x.strokeStyle = rgba(hi, 0.7 + 0.2 * Math.sin(t * 4)); x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, L0, th, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e2) { try { x.restore(); } catch (e3) {} }
    return r;
  };

  // ---------- showroom preview (local state only: nothing is saved, spent or equipped) ----------
  var PV = { T: 0, cmp: 0, i1: new Inst(), i2: new Inst(), sm: new Inst(), id: '' };
  function tiered(i) { return !!i && (i.s === 'ast' || i.s === 'mlt' || i.s === 'liv' || i.s === 'gate'); }
  function pvT() { return PV.T; }
  function pvPaint(x, i, cx, cy, s, t, w, h, small) {
    if (!i || !tiered(i)) return; if (PV.id !== i.id) { PV.id = i.id; PV.i1 = new Inst(); PV.i2 = new Inst(); PV.sm = new Inst(); }
    if (i.s !== 'ast') return; var now = performance.now(), inst = small ? PV.sm : PV.i1;
    inst.draw(x, { id: i.id, T: PV.T, cx: cx, cy: cy, rr: s, now: now, vx: 0, vy: 0, vis: 1, lean: false });
  }
  function chips(i) {
    if (!i) return ''; if (!tiered(i)) return '<p class="r349-fx r354-nt">Not tiered: this item has no tier upgrades, the preview shows how it looks.</p>';
    var h = '<div class="r354-tr" role="group" aria-label="Preview tier"><small>Preview tier (nothing is saved) · ' + (W.hubR351l && W.hubR351l.count && W.hubR351l.count[i.id] ? 'stage ' + ((W.hubR351l.cur && W.hubR351l.cur(i.id)) || 1) + ' · ' : '') + 'real tier now ' + liveT() + '</small><div>';
    for (var k = 0; k <= 8; k++) h += '<button class="r312-b' + (PV.T === k ? ' on' : '') + '" data-r354="' + k + '">T' + k + '</button>';
    h += '</div><div><button class="r312-b' + (PV.cmp ? ' on' : '') + '" data-r354="cmp">Compare with next</button><button class="r312-b" data-r354="replay">Replay tier-up</button></div><p class="r349-fx">' + say(i, PV.T) + '</p>' + (i.s === 'ast' ? '<div class="r354-sm"><canvas class="r354-smc" width="120" height="80" aria-label="Actual in-app size"></canvas><small>Actual size in the app</small></div>' : '') + '</div>';
    return h;
  }
  var TD = ['T0 Rock: the finished resting look.', 'T1 Ember: a small trail from the material.', 'T2 Dust: a ring of the material.', 'T3 Swell: warmer, steadier glow.', 'T4 Companion: a small copy of this look.', 'T5 Hum: two light layers and a soft sound.', 'T6 Shock: its own ring at the contact point.', 'T7 Crown: a crown from its own pieces.', 'T8 Gold: the brightest, full-trail final form.'];
  function say(i, T) { var q = own(i.id); if (!q) return TD[T] + ' ' + descr(i, T); var s = (W.hubR351l && W.hubR351l.view(i.id)) || 1, n = q.note(T, s); return 'T' + T + ' ' + q.names[T] + ': ' + q.text[T] + '.' + (n ? ' ' + n : ''); }
  function descr(i, T) { var L = lang(i.id); if (i.s !== 'ast') return i.s === 'mlt' ? 'The moonlet answers the tier with its own ring pieces and glow.' : i.s === 'liv' ? 'The rocket answers the tier with its engine glow, wing tips and trail.' : 'The portal answers the tier along its own frame.'; return T === 0 ? L.d + '.' : T === 4 ? 'Companion: a smaller ' + (itemOf(i.id) || {}).n + '.' : T === 7 ? 'Crown of ' + L.cr + '.' : T === 6 ? 'Shock: ' + L.sh + '.' : T === 1 || T === 2 ? 'Pieces: ' + L.pk.join(', ') + '.' : ''; }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r354]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var a = b.getAttribute('data-r354');
    if (a === 'cmp') PV.cmp = PV.cmp ? 0 : 1; else if (a === 'replay') { PV.i1.replay(PV.T); if (PV.T === 6) { PV.i1.S.push({ x: 0, y: 0, t0: performance.now(), d: 1100, a: 0 }); } } else { PV.T = +a; PV.i1.prev = PV.T; PV.i1.init = 0; PV.i1.P = []; PV.i1.S = []; }
    var wrap = b.closest('.r354-tr'); if (wrap) { wrap.querySelectorAll('[data-r354]').forEach(function (q) { var v = q.getAttribute('data-r354'); q.classList.toggle('on', v === String(PV.T) || (v === 'cmp' && PV.cmp)); }); var p = wrap.querySelector('.r349-fx'); var it = W.hubR349s && itemOf(W.hubR349s.sel()); if (p && it) p.textContent = say(it, PV.T); }
  }, true);
  // the small real-size canvas is repainted from the showroom loop
  function tick(ov, i) { try { var c = ov && ov.querySelector('.r354-smc'); if (!c || !i || i.s !== 'ast') return; var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); var cx = 60, cy = 40, r = 25; W.hubR349.paint(x, i, cx, cy, r, performance.now() / 1000, { T: PV.T, stage:W.hubR351l.view(i.id) }); pvPaint(x, i, cx, cy, r, 0, c.width, c.height, true); } catch (e) {} }
  // second (next-tier) rendering for the compare view
  function pvCompare(x, i, cx, cy, s, t, w, h) { if (!PV.cmp || !i || i.s !== 'ast') return false; var nT = Math.min(8, PV.T + 1); [[0.27, PV.T, PV.i1], [0.73, nT, PV.i2]].forEach(function (q) { x.save(); W.hubR349.paint(x, i, w * q[0], cy, s * 0.62, t, { T: q[1], stage:W.hubR351l.view(i.id), rot: 0.3 }); q[2].draw(x, { id: i.id, T: q[1], cx: w * q[0], cy: cy, rr: s * 0.62, now: performance.now(), vx: 0, vy: 0, vis: 1 }); x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 11px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('T' + q[1], w * q[0], h - 8); x.restore(); }); return true; }

  // ---------- catalogue (generated from the runtime registry) ----------
  function catalogue() {
    var rows = [], h = H(); if (!h) return rows; var CN = { ast: 'Asteroid', mlt: 'Moonlet', liv: 'Rocket', gate: 'Portal', ttl: 'Title', abl: 'Ability', thm: 'Theme', gun: 'Gun skin' };
    ['def_ast', 'def_mlt', 'def_liv', 'def_gate'].forEach(function (id) { var it = A.by[id]; rows.push({ id: id, n: it.n, slot: it.s, cat: CN[it.s], r: 'c', acq: 'default', tiered: it.s !== 'gate' || true, stages: 1, fam: lang(id).fam, d: lang(id).d, pk: lang(id).pk.join('+'), cr: lang(id).cr, sh: lang(id).sh, hm: lang(id).hm }); });
    h.items.forEach(function (i) { var t = tiered(i), L = t ? lang(i.id) : null, st = W.hubR351l && W.hubR351l.count ? (W.hubR351l.count[i.id] || 0) : 0; rows.push({ id: i.id, n: i.n, slot: i.s, cat: CN[i.s] || i.s, r: i.r, acq: i.crate ? 'crate only' : i.earn ? 'earned' : 'shop ' + i.p, tiered: t, stages: st || 1, fam: L && L.fam, d: L && L.d, pk: L && L.pk.join('+'), cr: L && L.cr, sh: L && L.sh, hm: L && L.hm }); });
    return rows;
  }
  W.hubR354 = { make: function () { return new Inst(); }, lang: lang, live: live, liveT: liveT, own: function () { return own(liveItem()); }, inst: function (o) { return o.lvx != null ? LIVE : o.big ? PV.i1 : null; }, shockAuto: shockAuto, contact: contact, hiCol: hiCol, hum: hum, up: upLive, chips: chips, pv: pvPaint, pvCompare: pvCompare, pvT: pvT, tick: tick, tiered: tiered, catalogue: catalogue, FAM: FAM, state: PV, version: 1 };
})();
