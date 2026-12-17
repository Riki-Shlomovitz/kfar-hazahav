/*
 * buildings.ts : איור לכל מבנה בכפר, וגם הבתים, הבאר, הדוכן, הלוח, הטרקטור והמשאית.
 * כל פונקציה מקבלת את הפינה האחורית של המבנה בשטח (x, y) ומחזירה מחרוזת SVG.
 */
import {
  P, f1, poly, line, box, qL, qR, shadow, roofX, roofY, winL, winR, archL, cyl, ellX, ellY, addDef
} from '../iso';
import { icon } from './common';
import { smoke, crate, hay, bush } from './props';

export function bakery(x: number, y: number): string {
  const w = 3, d = 3, h = 58, wall = '#ECD9B2';
  let s = shadow(x, y, w, d, .6) + box(x, y, w, d, h, wall);
  s += poly(qL(x, x + w, y + d, 0, 7), '#B89C6E', { stroke: false }) + poly(qR(x + w, y, y + d, 0, 7), '#9E845A', { stroke: false });
  [17, 31, 45].forEach(z => { s += line([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y, z)], '#CDB386', 1.4); });
  s += winL(x + .25, x + .85, y + d, 18, 42, '#FFD98A') + winL(x + 2.15, x + 2.75, y + d, 18, 42, '#FFD98A');
  s += archL(x + 1.1, x + 1.9, y + d, 0, 42, '#7A4423', { ah: 12 }) + line([P(x + 1.5, y + d, 0), P(x + 1.5, y + d, 30)], '#5A2F16', 1.5);
  s += winR(x + w, y + .4, y + 1, 18, 42, '#FFD98A') + winR(x + w, y + 2, y + 2.6, 18, 42, '#FFD98A');
  // סוכך מעל החלון השמאלי
  s += poly([P(x + .15, y + d, 46), P(x + .95, y + d, 46), P(x + .95, y + d + .35, 38), P(x + .15, y + d + .35, 38)], '#C4482F', { sw: 1 });
  const chimney = box(x + 1.9, y + .55, .45, .45, 50, '#B8654A', { z: h + 8 }) + box(x + 1.85, y + .5, .55, .55, 6, '#8A4630', { z: h + 56 });
  s += roofX(x, y, w, d, h, 44, '#C5623A', wall, chimney);
  s += smoke(x + 2.12, y + .77, h + 64);
  const [sx, sy] = P(x + 1.5, y + d, 50);
  s += `<g transform="translate(${f1(sx)} ${f1(sy)})"><rect x="-24" y="-16" width="48" height="28" rx="7" fill="#FFF8EA" stroke="#9C5B3A" stroke-width="2.2"/>${icon('i-bread', -12, -14, 24)}</g>`;
  s += crate(x + w + .2, y + 2.3, 'i-bread') + crate(x + w + .2, y + 1.6, 'i-cake');
  return s;
}

export function dairy(x: number, y: number): string {
  const w = 3, d = 3, h = 54, wall = '#EEF2F4';
  let s = shadow(x, y, w, d, .9);
  s += box(x, y, w, d, h, wall);
  s += poly(qL(x, x + w, y + d, 0, 10), '#4C9CC6', { stroke: false }) + poly(qR(x + w, y, y + d, 0, 10), '#2F7BA6', { stroke: false });
  s += winL(x + .25, x + .8, y + d, 20, 42, '#BFE3F0', '#2F6F96') + winL(x + 2.2, x + 2.75, y + d, 20, 42, '#BFE3F0', '#2F6F96');
  s += poly(qL(x + 1.05, x + 1.95, y + d, 0, 40), '#2F6F96') + line([P(x + 1.5, y + d, 0), P(x + 1.5, y + d, 40)], '#1F4C6B', 1.6);
  s += winR(x + w, y + .5, y + 1.1, 20, 42, '#BFE3F0', '#2F6F96') + winR(x + w, y + 1.9, y + 2.5, 20, 42, '#BFE3F0', '#2F6F96');
  s += roofY(x, y, w, d, h, 42, '#4C9CC6', wall);
  const [sx, sy] = P(x + 1.5, y + d, h + 16);
  s += `<g transform="translate(${f1(sx)} ${f1(sy)})"><circle r="15" fill="#FFF8EA" stroke="#2F6F96" stroke-width="2.4"/>${icon('i-cheese', -11, -11, 22)}</g>`;
  s += line([P(x + w, y + .8, 40), P(x + w + .45, y + .8, 40)], '#9AA7AB', 4);
  s += cyl(x + w + .55, y + .8, .4, 70, '#D6DEE2', { dome: true, bands: [[20, '#B9C4C8', 2], [45, '#B9C4C8', 2]] });
  s += cyl(x + w + .55, y + 1.9, .4, 70, '#D6DEE2', { dome: true, bands: [[20, '#B9C4C8', 2], [45, '#B9C4C8', 2]] });
  return s;
}

export function mill(x: number, y: number): string {
  const [cx, cy] = P(x + 1, y + 1, 14);
  let s = shadow(x, y, 2, 2, .9) + box(x, y, 2, 2, 14, '#C9B48A');
  addDef('g-mill', '<linearGradient id="g-mill" x1="0" x2="1"><stop offset="0" stop-color="#FFF8E6"/><stop offset=".5" stop-color="#F1E3C2"/><stop offset="1" stop-color="#C9B48A"/></linearGradient>');
  // גוף הטחנה (חרוט קטוע)
  s += `<path d="M${cx - 38} ${cy} L${cx - 24} ${cy - 112} A24 12 0 0 0 ${cx + 24} ${cy - 112} L${cx + 38} ${cy} A38 19 0 0 1 ${cx - 38} ${cy} Z" fill="url(#g-mill)" stroke="rgba(60,40,20,.5)" stroke-width="1.5"/>`;
  [28, 56, 84].forEach(z => {
    const r = 38 - 14 * z / 112;
    s += `<path d="M${f1(cx - r)} ${cy - z} A${f1(r)} ${f1(r / 2)} 0 0 0 ${f1(cx + r)} ${cy - z}" fill="none" stroke="#D8C49A" stroke-width="1.6"/>`;
  });
  s += `<path d="M${cx - 10} ${cy + 18} v-24 a10 10 0 0 1 20 0 v24 z" fill="#6B3E22" stroke="rgba(60,40,20,.6)" stroke-width="1.5"/>`;
  s += `<circle cx="${cx - 2}" cy="${cy - 62}" r="7" fill="#A9D9EC" stroke="#8A5A3B" stroke-width="2"/>`;
  s += `<path d="M${cx - 30} ${cy - 110} Q${cx} ${cy - 168} ${cx + 30} ${cy - 110} Z" fill="#8A5A3B" stroke="rgba(60,40,20,.6)" stroke-width="1.5"/><path d="M${cx - 18} ${cy - 122} Q${cx - 6} ${cy - 150} ${cx + 6} ${cy - 146}" stroke="#B07E58" stroke-width="3" fill="none" opacity=".7"/>`;
  // כנפי הטחנה מסתובבות (אנימציית SVG)
  let blades = '';
  for (let k = 0; k < 4; k++) {
    blades += `<g transform="rotate(${k * 90})"><rect x="-2.5" y="-76" width="5" height="76" fill="#6B4A2E"/><rect x="2.5" y="-72" width="22" height="46" fill="#FFF8EA" stroke="#6B4A2E" stroke-width="1.8"/><path d="M2.5 -56h22M2.5 -41h22M13.5 -72v46" stroke="#C9AE80" stroke-width="1.4"/></g>`;
  }
  s += `<g transform="translate(${cx - 14} ${cy - 120})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/>${blades}</g><circle r="7" fill="#5A3A22" stroke="#3A2414" stroke-width="2"/></g>`;
  s += crate(x + 2.15, y + 1.3, 'i-flour') + crate(x + 2.15, y + .6, 'i-cornmeal');
  return s;
}

export function factory(x: number, y: number): string {
  const w = 3, d = 3, h = 62, wall = '#F2E6C4';
  let s = cyl(x + .4, y - .45, .42, 92, '#F0C94A', { dome: true, bands: [[30, '#D9A92A', 2], [60, '#D9A92A', 2]] });
  s += line([P(x + .4, y - .45, 86), P(x + 1.2, y + .4, h + 6)], '#9AA7AB', 4);
  s += shadow(x, y, w, d, .6) + box(x, y, w, d, h, wall);
  s += poly(qL(x, x + w, y + d, 44, 53), '#E07A2E', { stroke: false }) + poly(qR(x + w, y, y + d, 44, 53), '#B9601C', { stroke: false });
  [.2, 1.05, 1.9].forEach(u => { s += winL(x + u + .05, x + u + .7, y + d, 18, 36, '#BFE3F0', '#E9DDB6'); });
  // שער גלילה בצד ימין ופס אזהרה מעליו
  s += poly(qR(x + w, y + .55, y + 2.1, 0, 38), '#9AA7AB');
  for (let z = 6; z < 38; z += 6) s += line([P(x + w, y + .55, z), P(x + w, y + 2.1, z)], '#7F8C90', 1.3);
  for (let k = 0; k < 6; k++) {
    const y0 = y + .55 + k * .26;
    s += poly(qR(x + w, y0, y0 + .13, 39, 44), k % 2 ? '#2A2A24' : '#F0C94A', { stroke: false });
  }
  s += box(x + .3, y + .3, .7, .55, 12, '#B9C3C7', { z: h }) + box(x + 1.6, y + .4, .5, .5, 9, '#B9C3C7', { z: h });
  s += cyl(x + 2.3, y + .6, .26, 74, '#E6DFD2', { z: h, bands: [[52, '#C4482F', 7], [64, '#C4482F', 7]] });
  s += smoke(x + 2.3, y + .6, h + 76);
  const [sx, sy] = P(x + 1.5, y + d, 80);
  s += `<g transform="translate(${f1(sx)} ${f1(sy)})"><path d="M-30 18v14M30 18v14" stroke="#6B7B80" stroke-width="3"/><rect x="-42" y="-16" width="84" height="34" rx="8" fill="#FFF8EA" stroke="#B9601C" stroke-width="2.4"/>${icon('i-snack', -36, -13, 28)}${icon('i-popcorn', 8, -13, 28)}</g>`;
  s += crate(x - .7, y + 2.3, 'i-peanut');
  return s;
}

export function warehouse(x: number, y: number): string {
  const w = 3, d = 3, h = 50, wall = '#D9A066';
  let s = shadow(x, y, w, d, .7) + box(x, y, w, d, h, wall);
  for (let u = .3; u < w; u += .3) s += line([P(x + u, y + d, 0), P(x + u, y + d, h)], '#B57F48', 1.2);
  for (let u = .3; u < d; u += .3) s += line([P(x + w, y + u, 0), P(x + w, y + u, h)], '#9A6A3A', 1.2);
  s += poly(qL(x + .8, x + 2.2, y + d, 0, 42), '#9C5B3A') + line([P(x + .8, y + d, 0), P(x + 2.2, y + d, 42)], '#FFF4E6', 3) +
    line([P(x + 2.2, y + d, 0), P(x + .8, y + d, 42)], '#FFF4E6', 3) + poly(qL(x + .8, x + 2.2, y + d, 0, 42), 'none', { stroke: '#FFF4E6', sw: 3 });
  s += roofX(x, y, w, d, h, 36, '#8FA0A6', wall);
  for (let u = .4; u < w; u += .45) s += line([P(x + u, y + d + .18, h - 3), P(x + u, y + d / 2, h + 36)], '#7A8A90', 1.4);
  const [sx, sy] = P(x + 1.5, y + d, 50);
  s += `<g transform="translate(${f1(sx)} ${f1(sy)})"><rect x="-16" y="-13" width="32" height="24" rx="6" fill="#FFF8EA" stroke="#8A5A3B" stroke-width="2"/>${icon('i-box', -9, -10, 18, 'style="color:#6E4429"')}</g>`;
  s += crate(x + w + .15, y + 2.3, 'i-corn') + crate(x + w + .15, y + 1.6, 'i-wheat') + hay(x + w + .2, y + .5);
  return s;
}

export function barn(x: number, y: number): string {
  const w = 3, d = 3, h = 58, wall = '#C4482F';
  let s = shadow(x, y, w, d, .8) + box(x, y, w, d, h, wall);
  for (let u = .25; u < w; u += .25) s += line([P(x + u, y + d, 0), P(x + u, y + d, h)], '#A63B25', 1.1);
  s += line([P(x, y + d, 0), P(x, y + d, h)], '#FFF4E6', 3) + line([P(x + w, y + d, 0), P(x + w, y + d, h)], '#FFF4E6', 3) + line([P(x + w, y, 0), P(x + w, y, h)], '#FFF4E6', 3);
  s += poly(qL(x + .8, x + 2.2, y + d, 0, 46), '#7A2A1B');
  s += poly(qL(x + .8, x + 2.2, y + d, 0, 46), 'none', { stroke: '#FFF4E6', sw: 3.5 }) +
    line([P(x + .8, y + d, 0), P(x + 2.2, y + d, 46)], '#FFF4E6', 3) + line([P(x + 2.2, y + d, 0), P(x + .8, y + d, 46)], '#FFF4E6', 3);
  s += winR(x + w, y + .5, y + 1.1, 24, 44, '#3A1A12', '#FFF4E6') + winR(x + w, y + 1.9, y + 2.5, 24, 44, '#3A1A12', '#FFF4E6');
  s += roofY(x, y, w, d, h, 48, '#7E2B1C', wall);
  s += poly(qL(x + 1.25, x + 1.75, y + d, h + 8, h + 26), '#3A1A12', { stroke: '#FFF4E6', sw: 2.5 });
  s += cyl(x + w + .85, y + 1, .55, 112, '#C9D3D6', { dome: true, domeCol: '#9AA7AB', bands: [[30, '#AEBBC0', 2], [60, '#AEBBC0', 2], [90, '#AEBBC0', 2]] });
  s += hay(x - .9, y + 2.2);
  return s;
}

export function goatShed(x: number, y: number): string {
  const w = 2, d = 2, h = 40, wall = '#B8865A';
  let s = shadow(x, y, w, d, .5) + box(x, y, w, d, h, wall);
  for (let u = .25; u < w; u += .25) s += line([P(x + u, y + d, 0), P(x + u, y + d, h)], '#9A6A3A', 1.1);
  s += archL(x + .6, x + 1.4, y + d, 0, 32, '#3F2614', { ah: 10 });
  s += roofX(x, y, w, d, h, 30, '#7C8F55', wall);
  s += hay(x + w + .2, y + .3);
  return s;
}

export function coop(x: number, y: number): string {
  const w = 2, d = 1.6, z = 12, h = 30, wall = '#D9A066';
  let s = shadow(x, y, w, d, .5);
  // ארבע רגליים: הלול עומד מעל הקרקע
  [[x + .1, y + .1], [x + w - .2, y + .1], [x + .1, y + d - .2], [x + w - .2, y + d - .2]].forEach(([a, b]) => { s += box(a, b, .1, .1, z, '#8A5A3B'); });
  s += box(x, y, w, d, h, wall, { z });
  for (let u = .25; u < w; u += .25) s += line([P(x + u, y + d, z), P(x + u, y + d, z + h)], '#B57F48', 1.1);
  s += poly(qL(x + .7, x + 1.2, y + d, z, z + 20), '#3F2614');
  s += poly([P(x + .7, y + d, z), P(x + 1.2, y + d, z), P(x + 1.2, y + d + .9, 0), P(x + .7, y + d + .9, 0)], '#C99A5E');
  s += roofY(x, y, w, d, z + h, 26, '#C5623A', wall);
  s += winR(x + w, y + .5, y + 1.1, z + 10, z + 24, '#FFF3DC', '#FFF8EA');
  return s;
}

export interface HouseOpts { chimney?: boolean; flowers?: string; door?: string; }

/** בית מגורים. dir = כיוון הרכס של הגג ('x' או 'y') */
export function house(x: number, y: number, w: number, d: number, h: number, wall: string, roof: string, dir: 'x' | 'y', o: HouseOpts = {}): string {
  let s = shadow(x, y, w, d, .5) + box(x, y, w, d, h, wall);
  s += winL(x + .25, x + .75, y + d, h * .35, h * .78, '#A9D9EC');
  s += poly(qL(x + w - .75, x + w - .3, y + d, 0, h * .72), o.door || '#8A5A3B');
  s += winR(x + w, y + .35, y + .85, h * .35, h * .78, '#A9D9EC') + (d > 1.6 ? winR(x + w, y + d - .85, y + d - .35, h * .35, h * .78, '#A9D9EC') : '');
  const chimney = o.chimney ? box(x + .3, y + .3, .32, .32, 40, '#A85A3E', { z: h + 4 }) : '';
  s += dir === 'x' ? roofX(x, y, w, d, h, 34, roof, wall, chimney) : roofY(x, y, w, d, h, 34, roof, wall, chimney);
  if (o.flowers) s += bush(x + .3, y + d + .35, .55, o.flowers) + bush(x + w - 1.1, y + d + .35, .5, '#F3D47A');
  return s;
}

export function well(x: number, y: number): string {
  let s = cyl(x, y, .38, 22, '#BFAE8E', { topCol: '#3E6E8E' });
  const [sx, sy] = P(x, y);
  s += `<g transform="translate(${f1(sx)} ${f1(sy)})"><path d="M-22 -18v-34M22 -18v-34" stroke="#7A5A3A" stroke-width="4"/><path d="M-30 -50L0 -70 30 -50z" fill="#C5623A" stroke="rgba(60,40,20,.6)" stroke-width="1.5"/><path d="M-22 -40h44" stroke="#7A5A3A" stroke-width="3"/><path d="M0 -40v12" stroke="#6E4429" stroke-width="1.5"/><rect x="-4" y="-30" width="8" height="7" fill="#8A5A3B"/></g>`;
  return s;
}

/** דוכן השוק ליד לוח ההזמנות */
export function market(x: number, y: number): string {
  const w = 3, d = 1.8;
  let s = shadow(x, y, w, d, .5) + box(x, y + .4, w, d - .4, 24, '#B8865A');
  [[x, y], [x + w - .1, y], [x, y + d - .1], [x + w - .1, y + d - .1]].forEach(([a, b]) => { s += box(a, b, .1, .1, 62, '#8A5A3B'); });
  // סוכך מפוספס
  const n = 8;
  for (let k = 0; k < n; k++) {
    const a = x - .15 + (w + .3) * k / n, b = x - .15 + (w + .3) * (k + 1) / n;
    s += poly([P(a, y - .15, 78), P(b, y - .15, 78), P(b, y + d + .35, 56), P(a, y + d + .35, 56)], k % 2 ? '#FFF8EA' : '#C4482F', { sw: 1 });
  }
  for (let k = 0; k < n; k++) {
    const a = x - .15 + (w + .3) * (k + .5) / n;
    const [sx, sy] = P(a, y + d + .35, 56);
    s += `<circle cx="${f1(sx)}" cy="${f1(sy + 3)}" r="6" fill="${k % 2 ? '#FFF8EA' : '#C4482F'}" stroke="rgba(60,40,20,.4)"/>`;
  }
  ['i-bread', 'i-yogurt', 'i-snack', 'i-cheese', 'i-popcorn'].forEach((id, k) => {
    const [sx, sy] = P(x + .35 + k * .58, y + d - .3, 24);
    s += icon(id, sx - 13, sy - 24, 26);
  });
  return s;
}

/** לוח ההזמנות עם הפתקים */
export function board(x: number, y: number): string {
  let s = shadow(x, y, 1.4, .3, .3);
  s += box(x, y, .1, .1, 60, '#7A5A3A') + box(x + 1.3, y, .1, .1, 60, '#7A5A3A');
  s += poly(qL(x - .05, x + 1.45, y + .12, 24, 62), '#B07E52', { sw: 2 }) + poly(qL(x + .05, x + 1.35, y + .13, 28, 58), '#D9B07A', { stroke: false });
  s += poly([P(x - .15, y + .12, 62), P(x + 1.55, y + .12, 62), P(x + 1.45, y - .2, 72), P(x - .05, y - .2, 72)], '#7E2B1C');
  const notes: [string, number, number, number, number][] = [
    ['#FFF8EA', .15, .5, 52, 36], ['#FCF0C8', .6, .95, 54, 40], ['#E8F3DF', 1.0, 1.28, 50, 34], ['#FFF8EA', .35, .7, 40, 30]
  ];
  notes.forEach(([c, a, b, z1, z0]) => {
    s += poly(qL(x + a, x + b, y + .14, z0, z1), c, { sw: .8 }) +
      line([P(x + a + .06, y + .14, z1 - 5), P(x + b - .06, y + .14, z1 - 5)], '#B9A57A', 1.2) +
      line([P(x + a + .06, y + .14, z1 - 9), P(x + b - .1, y + .14, z1 - 9)], '#B9A57A', 1.2);
    const [px, py] = P((x + a + x + b) / 2, y + .14, z1 - 1);
    s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="2" fill="#C4482F"/>`;
  });
  return s;
}

export function tractor(x: number, y: number): string {
  const x0 = x, x1 = x + .62;
  const wheel = (a: number, b: number, R: number) =>
    ellX(a, b, R, R, '#2E2E2A', { sw: 1.2 }) + ellX(a, b, R, R * .55, '#E4A927', { sw: 1 });
  let s = shadow(x, y, .62, 1.5, .3, .16);
  s += wheel(x0 - .02, y + .38, 18) + wheel(x0 - .02, y + 1.2, 11);
  s += box(x0 + .02, y + .05, .58, .62, 38, '#4E9A4A', { z: 12 }) + poly(qL(x0 + .08, x0 + .54, y + .67, 26, 46), '#BFE3F0', { sw: 1 }) + poly(qR(x0 + .6, y + .12, y + .6, 26, 46), '#9CC8D8', { sw: 1 });
  s += box(x0 - .03, y, .68, .72, 5, '#2F6B3F', { z: 52 });
  s += box(x0 + .1, y + .67, .42, .8, 18, '#3F8A44', { z: 12 }) + poly(qL(x0 + .14, x0 + .48, y + 1.47, 16, 26), '#2A2A24', { sw: .8 });
  s += box(x0 + .38, y + .9, .07, .07, 26, '#555', { z: 30 });
  s += wheel(x1 + .02, y + .38, 18) + wheel(x1 + .02, y + 1.2, 11);
  s += smoke(x0 + .41, y + .93, 58);
  return s;
}

/** המשאית של המשלוחים. מצוירת בשכבה נפרדת, כדי שאפשר יהיה להזיז אותה */
export function truck(x: number, y: number): string {
  const wheel = (xc: number, yy: number) => ellY(xc, yy, 11, 11, '#2E2E2A', { sw: 1 }) + ellY(xc, yy, 11, 5, '#C9D3D6', { sw: .8 });
  let s = shadow(x, y, 2.3, .9, .3, .18);
  s += wheel(x + .45, y) + wheel(x + 1.9, y);
  s += box(x, y + .08, 2.3, .8, 6, '#4A4A42', { z: 8 });
  s += box(x, y + .05, 1.58, .85, 42, '#FFF8EA', { z: 12 });
  const [lx, ly] = P(x + .8, y + .9, 34);
  s += `<g transform="translate(${f1(lx)} ${f1(ly)}) skewY(26.57)"><rect x="-26" y="-2" width="52" height="20" rx="4" fill="#2F6B3F"/>${icon('i-wheat', -23, 0, 16)}<path d="M-4 6h26M-4 12h18" stroke="#F3D47A" stroke-width="2.4" stroke-linecap="round"/></g>`;
  s += box(x + 1.62, y + .08, .66, .8, 30, '#C4482F', { z: 12 }) + poly(qR(x + 2.28, y + .18, y + .78, 26, 38), '#BFE3F0', { sw: 1 }) + poly(qL(x + 1.72, x + 2.14, y + .88, 24, 38), '#BFE3F0', { sw: 1 });
  s += wheel(x + .45, y + .9) + wheel(x + 1.9, y + .9);
  return `<g class="tgt" data-target="orders">${s}</g>`;
}
