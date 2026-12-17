/*
 * iso.ts : מנוע הציור האיזומטרי
 * הופך נקודה בשטח (x, y וגובה z) למיקום על המסך, ומצייר צורות בסיסיות כמחרוזות SVG.
 * מועבר מ-iso.js בדמו. הפונקציות כמעט זהות, רק עם טיפוסים.
 */

/** חצי רוחב וחצי גובה של משבצת אחת על המסך (בפיקסלים) */
export const HW = 48;
export const HH = 24;
/** אורך צלע של משבצת על המסך */
export const TL = Math.hypot(HW, HH);

/** נקודה על המסך: [x, y] */
export type Pt = [number, number];

/**
 * נוסחת ההטלה: נקודה בשטח (x, y, z) הופכת לנקודה על המסך.
 * ציר x הולך למטה-ימינה, ציר y למטה-שמאלה, והגובה z מעלה את הנקודה למעלה.
 */
export const P = (x: number, y: number, z = 0): Pt => [(x - y) * HW, (x + y) * HH - z];

/** עיגול לספרה אחת אחרי הנקודה, כדי שה-SVG יהיה קצר */
const r1 = (n: number) => Math.round(n * 10) / 10;
export const f1 = (n: number) => n.toFixed(1);

/** רשימת נקודות למחרוזת "x,y x,y ..." של SVG */
export const pts = (a: Pt[]) => a.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ');

/** צבע קו המתאר של כל הצורות */
const OUT = 'rgba(60,40,20,.5)';

/* ---------- הגדרות משותפות (מעברי צבע) ---------- */
const defs: Record<string, string> = {};

/** מוסיף הגדרה ל-<defs> של המפה (למשל מעבר צבע) */
export function addDef(id: string, svg: string): void {
  defs[id] = svg;
}

/** כל ההגדרות שנאספו, כמחרוזת אחת, בשביל <defs> */
export function defsSvg(): string {
  return Object.values(defs).join('');
}

/* ---------- צבעים ---------- */

/** מבהיר (a חיובי) או מכהה (a שלילי) צבע hex */
export function shade(hex: string, a: number): string {
  const c = hex.replace('#', '');
  const v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16));
  const m = (x: number) => Math.max(0, Math.min(255, Math.round(a >= 0 ? x + (255 - x) * a : x * (1 + a))));
  return '#' + v.map(m).map(x => x.toString(16).padStart(2, '0')).join('');
}

/* ---------- צורות בסיסיות ---------- */

export interface PolyOpts {
  /** צבע קו מתאר, או false בלי קו */
  stroke?: string | false;
  /** עובי הקו */
  sw?: number;
  /** תכונות נוספות ל-SVG, כטקסט */
  attr?: string;
}

/** מצולע */
export function poly(p: Pt[], fill: string, o: PolyOpts = {}): string {
  const st = o.stroke === false ? '' : ` stroke="${o.stroke || OUT}" stroke-width="${o.sw || 1.5}" stroke-linejoin="round"`;
  return `<polygon points="${pts(p)}" fill="${fill}"${st}${o.attr ? ' ' + o.attr : ''}/>`;
}

/** קו שבור */
export function line(a: Pt[], col: string, w: number, extra = ''): string {
  return `<polyline points="${pts(a)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}

/** קיר קדמי-שמאלי (מקביל לציר x) */
export const qL = (x0: number, x1: number, y: number, z0: number, z1: number): Pt[] =>
  [P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)];

/** קיר קדמי-ימני (מקביל לציר y) */
export const qR = (x: number, y0: number, y1: number, z0: number, z1: number): Pt[] =>
  [P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)];

/** משטח אופקי (רצפה או גג שטוח) */
export const qT = (x0: number, y0: number, x1: number, y1: number, z = 0): Pt[] =>
  [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];

export interface BoxOpts extends PolyOpts {
  /** גובה הבסיס */
  z?: number;
  /** צבעים ידניים לקיר שמאלי, ימני ולגג */
  l?: string;
  r?: string;
  t?: string;
  /** בלי משטח עליון */
  noTop?: boolean;
}

/** קופסה: שני קירות וגג, כל אחד בגוון אחר כדי שייראה תלת-ממדי */
export function box(x: number, y: number, w: number, d: number, h: number, col: string, o: BoxOpts = {}): string {
  const z = o.z || 0;
  return poly(qL(x, x + w, y + d, z, z + h), o.l || shade(col, -.03), o) +
    poly(qR(x + w, y, y + d, z, z + h), o.r || shade(col, -.2), o) +
    (o.noTop ? '' : poly(qT(x, y, x + w, y + d, z + h), o.t || shade(col, .14), o));
}

/** צל על הקרקע */
export function shadow(x: number, y: number, w: number, d: number, ext = .5, op = .17): string {
  return poly([P(x + .1, y + .05), P(x + w + ext, y + .05), P(x + w + ext, y + d + .2), P(x + .1, y + d + .2)], `rgba(35,50,15,${op})`, { stroke: false });
}

/** גג משולש, שהרכס שלו לאורך ציר x. mid = מה שמצויר בין שני צדי הגג (למשל ארובה) */
export function roofX(x: number, y: number, w: number, d: number, h: number, rh: number, col: string, wall: string, mid = '', ov = .18): string {
  const ym = y + d / 2, e = h - 3;
  const back: Pt[] = [P(x - ov, y - ov, e), P(x + w + ov, y - ov, e), P(x + w + ov, ym, h + rh), P(x - ov, ym, h + rh)];
  const front: Pt[] = [P(x - ov, y + d + ov, e), P(x + w + ov, y + d + ov, e), P(x + w + ov, ym, h + rh), P(x - ov, ym, h + rh)];
  const gable: Pt[] = [P(x + w, y, h), P(x + w, y + d, h), P(x + w, ym, h + rh)];
  const fasF: Pt[] = [P(x - ov, y + d + ov, e), P(x + w + ov, y + d + ov, e), P(x + w + ov, y + d + ov, e - 5), P(x - ov, y + d + ov, e - 5)];
  const fasR: Pt[] = [P(x + w + ov, y + d + ov, e), P(x + w + ov, ym, h + rh), P(x + w + ov, ym, h + rh - 5), P(x + w + ov, y + d + ov, e - 5)];
  return poly(back, shade(col, .2)) + mid + poly(gable, shade(wall, -.2)) + poly(front, col) +
    poly(fasF, shade(col, -.35)) + poly(fasR, shade(col, -.45)) +
    line([P(x - ov, ym, h + rh), P(x + w + ov, ym, h + rh)], shade(col, .4), 2.2);
}

/** גג משולש, שהרכס שלו לאורך ציר y (הצד המשולש פונה קדימה-שמאלה) */
export function roofY(x: number, y: number, w: number, d: number, h: number, rh: number, col: string, wall: string, mid = '', ov = .18): string {
  const xm = x + w / 2, e = h - 3;
  const back: Pt[] = [P(x - ov, y - ov, e), P(xm, y - ov, h + rh), P(xm, y + d + ov, h + rh), P(x - ov, y + d + ov, e)];
  const front: Pt[] = [P(x + w + ov, y - ov, e), P(xm, y - ov, h + rh), P(xm, y + d + ov, h + rh), P(x + w + ov, y + d + ov, e)];
  const gable: Pt[] = [P(x, y + d, h), P(x + w, y + d, h), P(xm, y + d, h + rh)];
  const f1_: Pt[] = [P(x - ov, y + d + ov, e), P(xm, y + d + ov, h + rh), P(xm, y + d + ov, h + rh - 5), P(x - ov, y + d + ov, e - 5)];
  const f2: Pt[] = [P(xm, y + d + ov, h + rh), P(x + w + ov, y + d + ov, e), P(x + w + ov, y + d + ov, e - 5), P(xm, y + d + ov, h + rh - 5)];
  const f3: Pt[] = [P(x + w + ov, y - ov, e), P(x + w + ov, y + d + ov, e), P(x + w + ov, y + d + ov, e - 5), P(x + w + ov, y - ov, e - 5)];
  return poly(gable, shade(wall, -.02)) + poly(back, shade(col, .2)) + mid + poly(front, shade(col, -.1)) +
    poly(f3, shade(col, -.45)) + poly(f1_, shade(col, -.3)) + poly(f2, shade(col, -.38)) +
    line([P(xm, y - ov, h + rh), P(xm, y + d + ov, h + rh)], shade(col, .4), 2.2);
}

/** חלון בקיר השמאלי */
export function winL(x0: number, x1: number, y: number, z0: number, z1: number, glass = '#A9D9EC', frame = '#FFF8EA'): string {
  const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  return poly(qL(x0, x1, y, z0, z1), frame, { sw: 1.2 }) + poly(qL(x0 + .06, x1 - .06, y, z0 + 3, z1 - 3), glass, { stroke: false }) +
    line([P(xm, y, z0 + 3), P(xm, y, z1 - 3)], frame, 1.8) + line([P(x0 + .06, y, zm), P(x1 - .06, y, zm)], frame, 1.8);
}

/** חלון בקיר הימני */
export function winR(x: number, y0: number, y1: number, z0: number, z1: number, glass = '#A9D9EC', frame = '#FFF8EA'): string {
  const ym = (y0 + y1) / 2, zm = (z0 + z1) / 2;
  return poly(qR(x, y0, y1, z0, z1), shade(frame, -.12), { sw: 1.2 }) + poly(qR(x, y0 + .06, y1 - .06, z0 + 3, z1 - 3), shade(glass, -.15), { stroke: false }) +
    line([P(x, ym, z0 + 3), P(x, ym, z1 - 3)], shade(frame, -.12), 1.8) + line([P(x, y0 + .06, zm), P(x, y1 - .06, zm)], shade(frame, -.12), 1.8);
}

export interface ArchOpts extends PolyOpts {
  /** גובה הקשת */
  ah?: number;
}

/** פתח מקושת (דלת) בקיר השמאלי */
export function archL(x0: number, x1: number, y: number, z0: number, z1: number, fill: string, o: ArchOpts = {}): string {
  const xm = (x0 + x1) / 2, rw = (x1 - x0) / 2, ah = o.ah || 10;
  const p: Pt[] = [P(x0, y, z0), P(x1, y, z0)];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10 * Math.PI;
    p.push(P(xm + rw * Math.cos(t), y, z1 - ah + ah * Math.sin(t)));
  }
  return poly(p, fill, o);
}

/** מעבר צבע אופקי לגליל, כדי שייראה עגול */
function grad(col: string): string {
  const id = 'gc' + col.slice(1);
  if (!defs[id]) {
    defs[id] = `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${shade(col, .3)}"/><stop offset=".42" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, -.32)}"/></linearGradient>`;
  }
  return `url(#${id})`;
}

export interface CylOpts {
  z?: number;
  /** פסים: [גובה, צבע, עובי] */
  bands?: [number, string, number?][];
  dome?: boolean;
  domeCol?: string;
  cone?: number;
  coneCol?: string;
  topCol?: string;
}

/** גליל עומד (ממגורה, מכל, ארובה) */
export function cyl(cx: number, cy: number, r: number, h: number, col: string, o: CylOpts = {}): string {
  const [sx, sy] = P(cx, cy, o.z || 0), rx = r * 67.88, ry = rx / 2, top = sy - h;
  let s = `<path d="M${r1(sx - rx)},${r1(sy)} L${r1(sx - rx)},${r1(top)} A${r1(rx)},${r1(ry)} 0 0 0 ${r1(sx + rx)},${r1(top)} L${r1(sx + rx)},${r1(sy)} A${r1(rx)},${r1(ry)} 0 0 1 ${r1(sx - rx)},${r1(sy)} Z" fill="${grad(col)}" stroke="${OUT}" stroke-width="1.5"/>`;
  if (o.bands) {
    o.bands.forEach(([z, c, w]) => {
      s += `<path d="M${r1(sx - rx)},${r1(sy - z)} A${r1(rx)},${r1(ry)} 0 0 0 ${r1(sx + rx)},${r1(sy - z)}" fill="none" stroke="${c}" stroke-width="${w || 4}"/>`;
    });
  }
  if (o.dome) {
    s += `<path d="M${r1(sx - rx)},${r1(top)} A${r1(rx)},${r1(rx * .85)} 0 0 1 ${r1(sx + rx)},${r1(top)} A${r1(rx)},${r1(ry)} 0 0 1 ${r1(sx - rx)},${r1(top)} Z" fill="${shade(o.domeCol || col, .12)}" stroke="${OUT}" stroke-width="1.5"/>`;
  } else if (o.cone) {
    s += `<path d="M${r1(sx - rx - 5)},${r1(top)} L${r1(sx)},${r1(top - o.cone)} L${r1(sx + rx + 5)},${r1(top)} A${r1(rx + 5)},${r1(ry + 2)} 0 0 1 ${r1(sx - rx - 5)},${r1(top)} Z" fill="${o.coneCol || shade(col, -.2)}" stroke="${OUT}" stroke-width="1.5"/>`;
  } else {
    s += `<ellipse cx="${r1(sx)}" cy="${r1(top)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${o.topCol || shade(col, .18)}" stroke="${OUT}" stroke-width="1.5"/>`;
  }
  return s;
}

/** אליפסה שוכבת על הקרקע (בריכה, כיכר) */
export function isoEll(x: number, y: number, r: number, fill: string, extra = ''): string {
  const [sx, sy] = P(x, y);
  return `<ellipse cx="${r1(sx)}" cy="${r1(sy)}" rx="${r1(r * 67.88)}" ry="${r1(r * 33.94)}" fill="${fill}" ${extra}/>`;
}

/** עיגול שעומד על קיר שמאלי-ימני (גלגל) */
export function ellX(x: number, yc: number, zc: number, R: number, fill: string, o: PolyOpts = {}): string {
  const p: Pt[] = [];
  for (let k = 0; k < 20; k++) {
    const t = k / 20 * Math.PI * 2;
    p.push(P(x, yc + R * Math.cos(t) / TL, zc + R * Math.sin(t)));
  }
  return poly(p, fill, o);
}

/** עיגול שעומד על קיר קדמי (גלגל) */
export function ellY(xc: number, y: number, zc: number, R: number, fill: string, o: PolyOpts = {}): string {
  const p: Pt[] = [];
  for (let k = 0; k < 20; k++) {
    const t = k / 20 * Math.PI * 2;
    p.push(P(xc + R * Math.cos(t) / TL, y, zc + R * Math.sin(t)));
  }
  return poly(p, fill, o);
}
