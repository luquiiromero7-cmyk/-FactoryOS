// Ilustraciones isométricas generadas en SVG para los modelos de DEMOSTRACIÓN.
// No son fotos de productos reales: sirven para que el catálogo se vea completo
// sin usar imágenes ajenas. Cuando una fuente real entregue imágenes, se usan
// esas en su lugar.

const S = 1; // escala
const CX = 200;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
const isLight = (hex) => { const [r, g, b] = hexToRgb(hex); return r * 0.299 + g * 0.587 + b * 0.114 > 170; };
// amt > 0 aclara, amt < 0 oscurece
export function shade(hex, amt) {
  const rgb = hexToRgb(hex);
  return rgbToHex(rgb.map((v) => (amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
}

function makeCtx(cy) {
  const out = [];
  const P = (x, y, z) => [CX + (x - y) * 0.866 * S, cy + (x + y) * 0.5 * S - z * S];
  const pts = (arr) => arr.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
  const poly = (arr, fill, extra = '') => out.push(`<polygon points="${pts(arr)}" fill="${fill}" ${extra}/>`);

  // Prisma: polígono en el plano XY extruido en Z, con escala opcional de la tapa.
  function prism(polyXY, z0, h, color, { topScale = 1, topFill, stroke } = {}) {
    const n = polyXY.length;
    const cxp = polyXY.reduce((s, p) => s + p[0], 0) / n;
    const cyp = polyXY.reduce((s, p) => s + p[1], 0) / n;
    const top = polyXY.map(([x, y]) => [cxp + (x - cxp) * topScale, cyp + (y - cyp) * topScale]);
    // orientación (para normales hacia afuera)
    let area = 0;
    for (let i = 0; i < n; i++) {
      const [x1, y1] = polyXY[i];
      const [x2, y2] = polyXY[(i + 1) % n];
      area += x1 * y2 - x2 * y1;
    }
    const sign = area > 0 ? 1 : -1;
    const faces = [];
    for (let i = 0; i < n; i++) {
      const a = polyXY[i];
      const b = polyXY[(i + 1) % n];
      let nx = (b[1] - a[1]) * sign;
      let ny = -(b[0] - a[0]) * sign;
      const len = Math.hypot(nx, ny) || 1;
      nx /= len; ny /= len;
      if (nx + ny <= 0.001) continue; // cara trasera
      const t = (nx - ny + 1.414) / 2.828;
      const fill = shade(color, -0.08 - 0.26 * t);
      const depth = a[0] + a[1] + b[0] + b[1];
      faces.push({ depth, quad: [P(a[0], a[1], z0), P(b[0], b[1], z0), P(top[(i + 1) % n][0], top[(i + 1) % n][1], z0 + h), P(top[i][0], top[i][1], z0 + h)], fill });
    }
    faces.sort((f, g) => f.depth - g.depth);
    for (const f of faces) poly(f.quad, f.fill, `stroke="${f.fill}" stroke-width="0.6" stroke-linejoin="round"`);
    poly(top.map(([x, y]) => P(x, y, z0 + h)), topFill || shade(color, 0.1), stroke ? `stroke="${stroke}" stroke-width="1"` : `stroke="${shade(color, 0.18)}" stroke-width="0.8" stroke-linejoin="round"`);
    return top;
  }
  const box = (x, y, z, w, d, h, color, opts) => prism([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, h, color, opts);
  const flat = (polyXY, z, fill, extra) => poly(polyXY.map(([x, y]) => P(x, y, z)), fill, extra);
  return { out, P, pts, poly, prism, box, flat, raw: (s) => out.push(s) };
}

const circle = (cx, cy, r, n = 40, rot = 0) => Array.from({ length: n }, (_, i) => {
  const a = rot + (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
const gearPoly = (cx, cy, r, teeth) => {
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    for (const [f, rr] of [[0, r * 0.84], [0.18, r * 0.84], [0.3, r], [0.7, r], [0.82, r * 0.84]]) {
      pts.push([cx + Math.cos(a0 + f * step) * rr, cy + Math.sin(a0 + f * step) * rr]);
    }
  }
  return pts;
};

const DRAW = {
  coaster(c, col) {
    c.prism(circle(30, 30, 92, 6, Math.PI / 6), -30, 12, shade(col, -0.05));
    c.prism(circle(-10, -10, 96, 6, Math.PI / 6), 0, 14, col);
    for (const [hx, hy] of [[-10, -10], [-60, -10], [40, -10], [-35, -53], [15, -53], [-35, 33], [15, 33]]) {
      c.flat(circle(hx, hy, 21, 6, Math.PI / 6), 14, shade(col, -0.22), `stroke="${shade(col, 0.15)}" stroke-width="1.2"`);
    }
  },
  pot(c, col) {
    const p = circle(0, 0, 62, 8, Math.PI / 8);
    c.prism(p, -10, 120, col, { topScale: 1.3 });
    c.flat(circle(0, 0, 70, 8, Math.PI / 8), 110, '#5B3A29');
    const [tx, ty] = c.P(0, 0, 112);
    const leaf = (dx, dy, rot, fill) => c.raw(`<ellipse cx="${tx + dx}" cy="${ty + dy}" rx="16" ry="44" fill="${fill}" transform="rotate(${rot} ${tx + dx} ${ty + dy})"/>`);
    leaf(-26, -38, -32, '#2F8F4E'); leaf(24, -40, 30, '#3BAA5C'); leaf(0, -55, 0, '#4CC46E'); leaf(-8, -30, -12, '#36A055'); leaf(14, -28, 16, '#2F8F4E');
  },
  vase(c, col) {
    let r = 52;
    for (let i = 0; i < 9; i++) {
      const nr = 52 + Math.sin(i / 2.2) * 16;
      c.prism(circle(0, 0, r, 10, i * 0.16), -40 + i * 22, 22, col, { topScale: nr / r });
      r = nr;
    }
    c.flat(circle(0, 0, r * 0.82, 10, 9 * 0.16), 158, shade(col, -0.35));
  },
  lamp(c, col) {
    const [gx, gy] = c.P(0, 0, 120);
    c.raw(`<circle cx="${gx}" cy="${gy}" r="120" fill="url(#glow)"/>`);
    c.prism(circle(0, 0, 50, 36), -40, 18, '#3A3D44');
    c.prism(circle(0, 0, 7, 16), -22, 80, '#8A8F98');
    c.prism(circle(0, 0, 78, 36), 50, 100, col, { topScale: 0.55 });
    c.flat(circle(0, 0, 43, 36), 150, '#FFE9A8');
  },
  phone(c, col) {
    c.box(-70, -30, -40, 140, 110, 16, col);
    // placa inclinada
    const back = [c.P(-62, 20, -24), c.P(62, 20, -24), c.P(62, -40, 120), c.P(-62, -40, 120)];
    c.poly(back, shade(col, 0.05), `stroke="${shade(col, 0.2)}" stroke-width="1"`);
    c.box(-62, 55, -24, 124, 14, 18, shade(col, -0.05));
    // teléfono apoyado
    const ph = [c.P(-48, 44, -4), c.P(48, 44, -4), c.P(48, -16, 140), c.P(-48, -16, 140)];
    c.poly(ph, '#16181D', 'stroke="#0B0C0F" stroke-width="2" stroke-linejoin="round"');
    const sc = [c.P(-42, 40, 4), c.P(42, 40, 4), c.P(42, -12, 132), c.P(-42, -12, 132)];
    c.poly(sc, 'url(#screen)');
  },
  organizer(c, col) {
    c.box(-90, -60, -40, 180, 120, 12, shade(col, -0.05));
    c.box(-80, -50, -28, 70, 50, 70, col);
    c.flat([[-74, -44], [-16, -44], [-16, -6], [-74, -6]], 42, shade(col, -0.35));
    c.box(-80, 8, -28, 70, 42, 40, col);
    c.flat([[-74, 14], [-16, 14], [-16, 44], [-74, 44]], 12, shade(col, -0.35));
    // lapiceras
    for (const [px, py, h, pc] of [[30, -20, 150, '#E31E24'], [48, -30, 140, '#2F6FDE'], [44, -6, 160, '#F5C518'], [58, -14, 130, '#2B2E35']]) c.prism(circle(px, py, 5, 8), -28, h - 30, pc);
    c.prism(circle(44, -18, 36, 36), -28, 100, col);
    c.flat(circle(44, -18, 30, 36), 72, shade(col, -0.35));
    for (const [px, py, h, pc] of [[34, -22, 150, '#E31E24'], [52, -26, 140, '#2F6FDE'], [44, -6, 160, '#F5C518']]) c.prism(circle(px, py, 5, 8), 72, h - 90, pc, { topScale: 0.6 });
    c.box(10, 30, -28, 70, 26, 22, shade(col, 0.05));
  },
  clip(c, col) {
    const shape = [[-70, -30], [70, -30], [70, 30], [-70, 30], [-70, 14], [50, 14], [50, -14], [-70, -14]];
    c.prism([[-80, -60], [80, -60], [80, 60], [-80, 60]], -40, 10, '#D9D9DC');
    for (const [oy, h] of [[-30, 34], [30, 34]]) {
      c.prism(shape.map(([x, y]) => [x, y + oy]), -30, h, col);
    }
    for (const [i, cc] of [[0, '#2B2E35'], [1, '#6B7078']]) c.prism([[-120, -36 + i * 60], [120, -36 + i * 60], [120, -28 + i * 60], [-120, -28 + i * 60]], -10, 7, cc);
  },
  dragon(c, col) {
    const path = [];
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      path.push([-110 + t * 190, Math.sin(t * Math.PI * 1.6) * 60 - 20, 10 + 18 * t]);
    }
    path.forEach(([x, y], i) => {
      const r = 10 + i * 2.6;
      const segCol = i % 2 ? col : shade(col, -0.1);
      c.prism(circle(x, y, r, 6, i * 0.3), -30, 16 + i * 2.4, segCol);
      const [sx, sy] = c.P(x, y, -14 + 16 + i * 2.4);
      c.raw(`<polygon points="${sx - 6},${sy} ${sx + 6},${sy} ${sx},${sy - 10 - i * 1.2}" fill="${shade(col, -0.3)}"/>`);
    });
    // cabeza
    const [lx, ly] = path[path.length - 1];
    const [hx, hy] = [lx + 26, ly + 4];
    c.prism([[hx - 22, hy - 26], [hx + 40, hy - 10], [hx + 40, hy + 10], [hx - 22, hy + 26]], -30, 40, col);
    const [ex, ey] = c.P(hx + 10, hy + 14, 22);
    c.raw(`<circle cx="${ex}" cy="${ey}" r="4.5" fill="#FFF"/><circle cx="${ex + 1}" cy="${ey}" r="2.2" fill="#111"/>`);
    const [h1x, h1y] = c.P(hx - 18, hy - 18, 10);
    c.raw(`<polygon points="${h1x - 8},${h1y} ${h1x + 6},${h1y} ${h1x - 14},${h1y - 34}" fill="${shade(col, -0.35)}"/>`);
    const [h2x, h2y] = c.P(hx - 18, hy + 14, 10);
    c.raw(`<polygon points="${h2x - 8},${h2y} ${h2x + 6},${h2y} ${h2x - 4},${h2y - 36}" fill="${shade(col, -0.25)}"/>`);
    // alas
    const [wx, wy] = c.P(10, -10, 30);
    c.raw(`<path d="M${wx} ${wy} l-60 -70 l20 40 l-40 -10 l40 50 z" fill="${shade(col, 0.15)}" stroke="${shade(col, -0.2)}" stroke-width="2" stroke-linejoin="round"/>`);
  },
  figure(c, col) {
    const g = '#8A8F98';
    c.box(-24, -14, -40, 18, 24, 70, g); c.box(8, -14, -40, 18, 24, 70, g);
    c.box(-32, -20, 30, 64, 40, 70, col);
    c.box(-52, -10, 40, 18, 20, 56, shade(col, -0.05)); c.box(36, -10, 40, 18, 20, 56, shade(col, -0.05));
    c.box(-20, -18, 104, 40, 36, 40, g);
    const [e1x, e1y] = c.P(-8, 18, 128); const [e2x, e2y] = c.P(8, 18, 128);
    c.raw(`<circle cx="${e1x}" cy="${e1y}" r="5" fill="#FFD84A"/><circle cx="${e2x}" cy="${e2y}" r="5" fill="#FFD84A"/>`);
    c.prism(circle(0, 0, 3, 8), 144, 22, '#2B2E35');
    const [ax, ay] = c.P(0, 0, 168); c.raw(`<circle cx="${ax}" cy="${ay}" r="6" fill="#E31E24"/>`);
  },
  keychain(c, col) {
    const rr = [];
    for (const [cx, cy, a0] of [[60, 30, 0], [-60, 30, 90], [-60, -30, 180], [60, -30, 270]]) {
      for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; rr.push([cx + Math.cos(a) * 22, cy + Math.sin(a) * 22]); }
    }
    c.prism(rr, -10, 14, col);
    c.flat(circle(-64, -32, 9, 20), 4, shade(col, -0.45));
    const [tx, ty] = c.P(-20, 6, 4);
    c.raw(`<text x="0" y="0" transform="matrix(0.866 0.5 -0.866 0.5 ${tx} ${ty})" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="34" fill="${isLight(col) ? shade(col, -0.45) : shade(col, 0.6)}" text-anchor="middle">NOMBRE</text>`);
    const [rx, ry] = c.P(-96, -64, 4);
    c.raw(`<ellipse cx="${rx}" cy="${ry}" rx="34" ry="34" fill="none" stroke="#B8BCC2" stroke-width="7"/><ellipse cx="${rx}" cy="${ry}" rx="34" ry="34" fill="none" stroke="#E9EBEE" stroke-width="2"/>`);
  },
  headphones(c, col) {
    c.prism(circle(0, 0, 70, 40), -40, 14, col);
    c.prism([[-10, -10], [10, -10], [10, 10], [-10, 10]], -26, 160, col);
    const [tx, ty] = c.P(0, 0, 134);
    c.raw(`<path d="M${tx - 64} ${ty + 60} C ${tx - 70} ${ty - 40}, ${tx + 70} ${ty - 40}, ${tx + 64} ${ty + 60}" fill="none" stroke="#1E2026" stroke-width="12" stroke-linecap="round"/>`);
    c.raw(`<rect x="${tx - 82}" y="${ty + 40}" width="34" height="62" rx="16" fill="#25272E"/><rect x="${tx + 48}" y="${ty + 40}" width="34" height="62" rx="16" fill="#1A1C21"/>`);
    c.raw(`<rect x="${tx - 76}" y="${ty + 50}" width="10" height="42" rx="5" fill="${shade(col === '#2B2E35' ? '#E31E24' : col, 0)}"/>`);
    c.box(-30, -14, 120, 60, 28, 10, col);
  },
  gear(c, col) {
    c.prism(gearPoly(-20, -10, 88, 16), -30, 24, col);
    c.flat(circle(-20, -10, 18, 24), -6, shade(col, -0.45));
    c.prism(gearPoly(78, 82, 46, 10), -30, 24, shade(col === '#F1F1EF' ? '#9AA0A6' : col, -0.05));
    c.flat(circle(78, 82, 10, 20), -6, '#3A3D44');
  },
  knob(c, col) {
    const knurl = []; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; const r = i % 2 ? 64 : 58; knurl.push([Math.cos(a) * r, Math.sin(a) * r]); }
    c.prism(circle(0, 0, 70, 40), -40, 10, '#C9CCD1');
    c.prism(knurl, -30, 70, col, { topScale: 0.9 });
    c.prism(circle(0, 0, 50, 40), 40, 8, shade(col, 0.05));
    c.flat([[-4, -50], [4, -50], [4, -10], [-4, -10]], 48, '#E31E24');
  },
  wrench(c, col) {
    c.prism([[-110, -80], [110, -80], [110, 80], [-110, 80]], -40, 10, '#E3E4E6');
    const wr = [[-90, -8], [40, -8], [52, -26], [84, -26], [70, -8], [70, 8], [84, 26], [52, 26], [40, 8], [-90, 8]];
    c.prism(wr.map(([x, y]) => [x, y - 30]), -30, 10, '#9AA0A6');
    c.prism([[-90, 20], [70, 20], [70, 64], [-90, 64]], -30, 16, col);
    for (let i = 0; i < 6; i++) c.flat(circle(-72 + i * 26, 42, 6 + i * 1.2, 6), -14, shade(col, -0.4));
  },
  house(c, col) {
    c.box(-110, -90, -40, 220, 180, 8, '#D8D2C8');
    c.box(-70, -50, -32, 140, 100, 80, col);
    const roof = shade(col === '#F1F1EF' ? '#650D16' : '#E31E24', -0.1);
    const a = c.P(-78, -58, 48), b = c.P(78, -58, 48), cc = c.P(78, 58, 48), d = c.P(-78, 58, 48);
    const r1 = c.P(-78, 0, 110), r2 = c.P(78, 0, 110);
    c.poly([b, cc, r2], shade(roof, -0.25));
    c.poly([d, cc, r2, r1], roof);
    for (const [wx, wz] of [[-40, 0], [10, 0], [40, 0]]) c.poly([c.P(wx, 50.5, wz), c.P(wx + 22, 50.5, wz), c.P(wx + 22, 50.5, wz + 26), c.P(wx, 50.5, wz + 26)], '#9FC4E8');
    c.poly([c.P(-30, 50.5, -32), c.P(-12, 50.5, -32), c.P(-12, 50.5, 10), c.P(-30, 50.5, 10)], shade('#C89B6D', -0.2));
    for (const wy of [-30, 0, 25]) c.poly([c.P(70.5, wy, 0), c.P(70.5, wy + 18, 0), c.P(70.5, wy + 18, 26), c.P(70.5, wy, 26)], '#86AFD6');
    c.prism(circle(-90, 70, 14, 12), -32, 30, '#3BAA5C');
  },
  trophy(c, col) {
    c.box(-50, -50, -40, 100, 100, 26, '#2B2E35');
    c.box(-38, -38, -14, 76, 76, 12, '#3A3D44');
    c.prism(circle(0, 0, 9, 16), -2, 60, col);
    c.prism(circle(0, 0, 30, 32), 58, 70, col, { topScale: 1.9 });
    c.flat(circle(0, 0, 52, 32), 128, shade(col, -0.3));
    const [hx, hy] = c.P(0, 0, 100);
    c.raw(`<path d="M${hx - 54} ${hy - 20} c -40 0 -36 44 0 44" fill="none" stroke="${shade(col, -0.15)}" stroke-width="9"/><path d="M${hx + 54} ${hy - 20} c 40 0 36 44 0 44" fill="none" stroke="${shade(col, -0.25)}" stroke-width="9"/>`);
    const [sx, sy] = c.P(0, 50, -27);
    c.raw(`<rect x="${sx - 22}" y="${sy - 8}" width="44" height="12" rx="2" fill="#D9B44A" transform="skewY(-30 ${sx} ${sy})"/>`);
  },
};

export const ILLUSTRATION_KINDS = Object.keys(DRAW);

const BACKGROUNDS = [
  ['#F7F7F8', '#E9EAEC'],
  ['#FBF4F4', '#EFE3E4'],
  ['#F3F6F8', '#E3E8EC'],
];

/** Devuelve el SVG como texto. variant cambia fondo y encuadre (fotos adicionales). */
export function illustrationSvg(kind, color, variant = 0, { bare = false } = {}) {
  const draw = DRAW[kind] || DRAW.organizer;
  const c = makeCtx(230);
  draw(c, color || '#E31E24');
  const [b1, b2] = BACKGROUNDS[variant % BACKGROUNDS.length];
  const zoom = variant === 2 ? 'transform="translate(-60 -70) scale(1.3)"' : variant === 1 ? 'transform="translate(400 0) scale(-1 1)"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient>
<radialGradient id="sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
<linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#650D16"/><stop offset=".55" stop-color="#E31E24"/><stop offset="1" stop-color="#F28C28"/></linearGradient>
<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#000" fill-opacity=".06"/></pattern>
</defs>
${bare ? '' : '<rect width="400" height="400" fill="url(#bg)"/><rect width="400" height="400" fill="url(#grid)"/>'}
<g ${zoom}><ellipse cx="200" cy="300" rx="150" ry="52" fill="url(#sh)"/>${c.out.join('')}</g>
</svg>`;
}

const cache = new Map();
export function illustrationUrl(kind, color, variant = 0, opts = {}) {
  const key = `${kind}|${color}|${variant}|${opts.bare ? 1 : 0}`;
  if (!cache.has(key)) cache.set(key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(illustrationSvg(kind, color, variant, opts)));
  return cache.get(key);
}

/** Lista de imágenes para un modelo: fotos reales si existen, ilustraciones si es demo. */
export function modelImages(model) {
  if (model.images && model.images.length) return model.images.map((src) => ({ src, illustrative: false }));
  const ill = model.illustration || { kind: 'organizer', colors: ['#E31E24'] };
  const colors = ill.colors && ill.colors.length ? ill.colors : ['#E31E24'];
  const list = colors.map((col, i) => ({ src: illustrationUrl(ill.kind, col, i), illustrative: true }));
  if (list.length < 2) list.push({ src: illustrationUrl(ill.kind, colors[0], 2), illustrative: true });
  return list;
}
