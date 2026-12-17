/*
 * ground.ts : הקרקע. האי עם המצוק, הדשא, הדרכים, הכיכר, בסיס השדות, המכלאות והבריכה.
 * כל מה שכאן שטוח ונמצא מתחת לכל השאר, ולכן מצויר ראשון.
 */
import { P, Pt, f1, poly, line, qL, qR, qT, isoEll, addDef } from '../iso';
import { CROPS } from '../../../../core/data/game-config';
import { rnd } from './common';

/** גודל הכפר במשבצות (N על N), ו-E = שוליים מסביב */
export const N = 32;
export const E = 3;

export function ground(): string {
  const a = -E, b = N + E;
  let g = '';

  // המצוק: שני הקירות של האי, ופסי אדמה עליהם
  g += poly(qL(a, b, b, -54, 0), '#B07A4B', { stroke: 'rgba(70,40,20,.5)', sw: 2 }) + poly(qR(b, a, b, -54, 0), '#8F5F37', { stroke: 'rgba(70,40,20,.5)', sw: 2 });
  g += line([P(a, b, -20), P(b, b, -20), P(b, a, -20)], '#C9915C', 4, 'opacity=".7"') + line([P(a, b, -38), P(b, b, -38), P(b, a, -38)], '#9A6538', 3, 'opacity=".6"');

  // הדשא: משטח ירוק, כתמים בגוונים, קווצות עשב ופרחים קטנים
  g += poly(qT(a, a, b, b), '#98C870', { stroke: '#6E9E4C', sw: 3 });
  const greens = ['#8CBE64', '#A6D17C', '#86B85C', '#9FCB76'];
  for (let k = 0; k < 90; k++) g += isoEll(rnd() * (N + 4) - 2, rnd() * (N + 4) - 2, .5 + rnd() * 1.8, greens[k % 4], 'opacity=".55"');
  let tufts = '';
  for (let k = 0; k < 260; k++) {
    const [sx, sy] = P(rnd() * (N + 5) - 2.5, rnd() * (N + 5) - 2.5);
    tufts += `M${f1(sx - 3)} ${f1(sy)}l3 -6 3 6M${f1(sx + 1)} ${f1(sy)}l3 -4`;
  }
  g += `<path d="${tufts}" stroke="#6FA34E" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const fl = ['#FFFFFF', '#F3D47A', '#F2A7B8', '#FFFFFF'];
  for (let k = 0; k < 120; k++) {
    const [sx, sy] = P(rnd() * (N + 4) - 2, rnd() * (N + 4) - 2);
    g += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${(1.6 + rnd() * 1.2).toFixed(1)}" fill="${fl[k % 4]}" opacity=".9"/>`;
  }

  // דרכים: דרך ראשית, שתי דרכים רוחביות וקווים מקווקווים
  const road = (p: Pt[]) => poly(p, '#E4C78F', { stroke: '#C4A066', sw: 2.5 });
  g += road(qT(11, a, 12.3, b)) + road(qT(12.3, 9, b, 10.3)) + road(qT(12.3, 25.5, b, 26.8));
  g += line([P(11.45, a), P(11.45, b)], '#D2B079', 2, 'stroke-dasharray="14 22"') + line([P(11.85, a), P(11.85, b)], '#D2B079', 2, 'stroke-dasharray="10 26"');
  g += line([P(12.3, 9.45), P(b, 9.45)], '#D2B079', 2, 'stroke-dasharray="14 22"') + line([P(12.3, 25.95), P(b, 25.95)], '#D2B079', 2, 'stroke-dasharray="14 22"');
  // שבילים קצרים מהדרך אל המבנים
  g += road(qT(9, 14.3, 11, 15.2)) + road(qT(15, 8, 15.9, 9)) + road(qT(19.9, 8, 20.8, 9)) + road(qT(12.3, 13, 13.4, 13.8)) +
    road(qT(12.3, 19, 13.4, 19.8)) + road(qT(18.7, 24.2, 19.6, 25.5)) + road(qT(21.2, 19.9, 22.2, 20.7)) + road(qT(21.2, 13, 22.2, 13.8)) + road(qT(15, 26.8, 15.8, 27.3));

  // כיכר הכפר
  g += isoEll(5.6, 5.6, 1.9, '#E9D3A6', 'stroke="#C9A66B" stroke-width="2.5"') + isoEll(5.6, 5.6, 1.2, '#F0DFB8', 'opacity=".8"');
  g += road(qT(7.4, 5.2, 11, 6));

  // בסיס אדמה מתחת לכל שדה. החלקות עצמן מצוירות מעליו (PlotComponent)
  for (const C of Object.values(CROPS)) {
    g += poly(qT(C.x - .28, C.y - .28, C.x + C.width + .28, C.y + C.depth + .28), '#B98A5B', { stroke: '#8A5A3B', sw: 2.5 });
  }
  // משטח החניה של הטרקטור
  g += poly(qT(8.55, 15.1, 10, 17.1), '#D2B482', { stroke: '#B8955E', sw: 2 });

  // מכלאות: מרעה הפרות, חצר העיזים וחצר התרנגולות
  g += poly(qT(22.6, 5, 30.4, 8.7), '#89BF61', { stroke: false });
  for (let k = 0; k < 30; k++) g += isoEll(22.8 + rnd() * 7.4, 5.2 + rnd() * 3.3, .25 + rnd() * .4, '#7BB255', 'opacity=".7"');
  g += poly(qT(22, 11.4, 28.2, 16.8), '#C3CB8C', { stroke: false });
  for (let k = 0; k < 20; k++) g += isoEll(22.3 + rnd() * 5.7, 11.7 + rnd() * 4.8, .2 + rnd() * .35, '#D6C895', 'opacity=".8"');
  g += poly(qT(22, 18.4, 27.4, 23.8), '#DCC793', { stroke: false });
  for (let k = 0; k < 40; k++) {
    const [sx, sy] = P(22.3 + rnd() * 4.8, 18.7 + rnd() * 4.8);
    g += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="1.6" fill="#F3D47A" opacity=".9"/>`;
  }

  // הבריכה: חוף, מים, אדוות ועלי שושן
  addDef('g-water', '<radialGradient id="g-water" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#B9E2F0"/><stop offset="1" stop-color="#6FB0D1"/></radialGradient>');
  g += isoEll(18.2, 15.2, 2.25, '#E5D3A0', 'stroke="#C9AE80" stroke-width="2"') + isoEll(18.2, 15.2, 1.95, 'url(#g-water)');
  const [px, py] = P(18.2, 15.2);
  g += `<g stroke="#fff" stroke-width="2.4" fill="none" opacity=".75" stroke-linecap="round"><path d="M${f1(px - 70)} ${f1(py - 8)}q12 -6 24 0"><animate attributeName="opacity" values=".2;.9;.2" dur="3s" repeatCount="indefinite"/></path><path d="M${f1(px + 20)} ${f1(py + 14)}q12 -6 24 0"><animate attributeName="opacity" values=".9;.2;.9" dur="3.4s" repeatCount="indefinite"/></path><path d="M${f1(px - 10)} ${f1(py - 26)}q10 -5 20 0"/></g>`;
  g += `<g fill="#6FB36A" stroke="#3F7A3A" stroke-width="1"><path d="M${f1(px + 60)} ${f1(py - 10)}a10 5 0 1 1 1 0l-1 -5z"/><path d="M${f1(px - 90)} ${f1(py + 16)}a8 4 0 1 1 1 0l-1 -4z"/></g><circle cx="${f1(px + 64)}" cy="${f1(py - 16)}" r="3" fill="#F2A7B8"/>`;

  return g;
}
