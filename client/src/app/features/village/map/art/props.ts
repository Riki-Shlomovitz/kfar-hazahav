/*
 * props.ts : פרטים קטנים בנוף. עשן, עצים, שיחים, חבילות קש, ארגזים, גדרות, פנסים ושלטים.
 */
import { P, Pt, f1, box, line, shadow } from '../iso';
import { icon } from './common';

/** עשן מארובה: שלושה עיגולים שעולים ונעלמים (אנימציית SVG, בלי קוד) */
export function smoke(x: number, y: number, z: number): string {
  const [sx, sy] = P(x, y, z);
  let s = '<g fill="#fff">';
  ([[0, 4, 4.2], [1.4, 5, 5], [2.8, 4, 4.6]] as const).forEach(([b, r0, d], k) => {
    const cx = sx + k * 2;
    s += `<circle cx="${f1(cx)}" cy="${f1(sy)}" r="${r0}" opacity="0">` +
      `<animate attributeName="cy" values="${f1(sy)};${f1(sy - 70)}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` +
      `<animate attributeName="cx" values="${f1(cx)};${f1(cx + 18)}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` +
      `<animate attributeName="r" values="${r0};${r0 + 11}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values=".9;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
  });
  return s + '</g>';
}

export type TreeKind = 'round' | 'pine' | 'fruit' | 'citrus';

/** עץ. s = גודל, kind = סוג העץ */
export function tree(x: number, y: number, s = 1, kind: TreeKind = 'round'): string {
  const [sx, sy] = P(x, y);
  let g = `<g transform="translate(${f1(sx)} ${f1(sy)}) scale(${s})"><ellipse cx="12" cy="3" rx="30" ry="12" fill="rgba(35,50,15,.2)"/>`;
  if (kind === 'pine') {
    g += '<rect x="-4" y="-16" width="8" height="18" fill="#7A5A3A"/><path d="M0 -96L-24 -44h48z" fill="#3B7748"/><path d="M0 -80L-29 -28h58z" fill="#46864F"/><path d="M0 -62L-34 -12h68z" fill="#529557"/><path d="M0 -96L-24 -44h12zM0 -80L-29 -28h12zM0 -62L-34 -12h12z" fill="#fff" opacity=".1"/>';
  } else {
    g += '<rect x="-4.5" y="-30" width="9" height="32" rx="3" fill="#7A5A3A"/><circle cx="0" cy="-56" r="28" fill="#4B8F53"/><circle cx="-16" cy="-44" r="18" fill="#5FA464"/><circle cx="15" cy="-46" r="19" fill="#66AD69"/><circle cx="3" cy="-70" r="15" fill="#79C07B"/><circle cx="-9" cy="-64" r="8" fill="#93CF8B" opacity=".8"/>';
    if (kind === 'fruit') g += '<g fill="#D9483A" stroke="#9E2B1E" stroke-width=".8"><circle cx="-12" cy="-50" r="3.4"/><circle cx="10" cy="-60" r="3.4"/><circle cx="17" cy="-40" r="3.4"/><circle cx="-2" cy="-38" r="3.4"/><circle cx="-19" cy="-34" r="3"/><circle cx="4" cy="-50" r="3"/></g>';
    if (kind === 'citrus') g += '<g fill="#F29A2E" stroke="#B9661A" stroke-width=".8"><circle cx="-12" cy="-50" r="3.6"/><circle cx="10" cy="-60" r="3.6"/><circle cx="17" cy="-40" r="3.6"/><circle cx="-2" cy="-38" r="3.6"/><circle cx="-19" cy="-34" r="3.2"/></g>';
  }
  return g + '</g>';
}

/** שיח, אפשר עם פרחים בצבע flowers */
export function bush(x: number, y: number, s = 1, flowers?: string): string {
  const [sx, sy] = P(x, y);
  let g = `<g transform="translate(${f1(sx)} ${f1(sy)}) scale(${s})"><ellipse cx="6" cy="2" rx="24" ry="8" fill="rgba(35,50,15,.16)"/><circle cx="-10" cy="-8" r="11" fill="#55995A"/><circle cx="6" cy="-11" r="13" fill="#66AD69"/><circle cx="17" cy="-5" r="9" fill="#4B8F53"/>`;
  if (flowers) g += `<g fill="${flowers}"><circle cx="-8" cy="-12" r="2.4"/><circle cx="4" cy="-18" r="2.4"/><circle cx="12" cy="-8" r="2.4"/><circle cx="-2" cy="-5" r="2.2"/><circle cx="16" cy="-14" r="2"/></g>`;
  return g + '</g>';
}

/** חבילת קש */
export function hay(x: number, y: number): string {
  return shadow(x, y, .7, .5, .25, .14) + box(x, y, .7, .5, 18, '#E8C25A', { stroke: 'rgba(150,100,20,.6)' }) +
    line([P(x + .23, y + .5, 0), P(x + .23, y + .5, 18), P(x + .23, y, 18)], '#C99A2A', 1.6) +
    line([P(x + .47, y + .5, 0), P(x + .47, y + .5, 18), P(x + .47, y, 18)], '#C99A2A', 1.6);
}

/** ארגז עץ, אפשר עם איקון של מוצר מעליו */
export function crate(x: number, y: number, item?: string): string {
  const [sx, sy] = P(x + .25, y + .25, 18);
  return box(x, y, .5, .5, 16, '#C99A5E') + (item ? icon(item, sx - 12, sy - 20, 24) : '');
}

/** קטע גדר בין שתי נקודות בשטח */
export function fenceSeg(a: [number, number], b: [number, number]): string {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / .6));
  let s = '';
  [10, 19].forEach(z => {
    const rail: Pt[] = [P(a[0], a[1], z), P(b[0], b[1], z)];
    s += line(rail, '#6E4429', 5) + line(rail, '#C08E5C', 2.6);
  });
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    const post: Pt[] = [P(x, y, 0), P(x, y, 24)];
    s += line(post, '#6E4429', 6) + line(post, '#A8774C', 3.4);
  }
  return s;
}

/** פנס רחוב */
export function lamp(x: number, y: number): string {
  const [sx, sy] = P(x, y);
  return `<g transform="translate(${f1(sx)} ${f1(sy)})"><ellipse cx="4" cy="1" rx="8" ry="3" fill="rgba(0,0,0,.15)"/><rect x="-1.6" y="-48" width="3.2" height="48" fill="#4A4A42"/><path d="M-6 -48h12l-2 -8h-8z" fill="#4A4A42"/><circle cx="0" cy="-51" r="3.4" fill="#FFE58A"/></g>`;
}

/** שלט קטן עם איקון (ליד כל שדה) */
export function sign(x: number, y: number, iconId: string): string {
  const [sx, sy] = P(x, y);
  return `<g transform="translate(${f1(sx)} ${f1(sy)})"><ellipse cx="3" cy="1" rx="10" ry="4" fill="rgba(0,0,0,.15)"/><rect x="-2" y="-40" width="4" height="40" fill="#7A5A3A"/><rect x="-18" y="-58" width="36" height="28" rx="5" fill="#FFF8EA" stroke="#8A5A3B" stroke-width="2.2"/>${icon(iconId, -11, -55, 22)}</g>`;
}
