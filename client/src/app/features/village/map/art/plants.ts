/*
 * plants.ts : הצמחים בחלקות. לכל גידול יש ציור לכל שלב: נבט, גדל, בשל.
 * PlotComponent משתמש בקובץ הזה כדי לצייר חלקה אחת.
 */
import { P, Pt, f1, poly, line, qT } from '../iso';
import { CropId, PlotStage } from '../../../../core/models/crop.model';

/** ארבע נקודות בתוך החלקה שבהן שותלים צמח (יחסית לפינת החלקה) */
const SPOTS: [number, number][] = [[.28, .3], [.28, .72], [.72, .3], [.72, .72]];

/** צמח אחד בנקודה (sx, sy) על המסך */
function plant(type: CropId, stage: PlotStage, sx: number, sy: number): string {
  let s = `<g transform="translate(${f1(sx)} ${f1(sy)})">`;
  if (stage === 'sprout') {
    s += '<path d="M0 0V-7" stroke="#3F7A3A" stroke-width="1.8" stroke-linecap="round"/><path d="M0-5c-5 0-7-2-7-5 4 0 7 1 7 5zM0-6c0-4 2-5 6-5 0 3-2 5-6 5z" fill="#7BC27D" stroke="#3F7A3A" stroke-width=".8"/>';
  } else if (type === 'corn') {
    if (stage === 'growing') s += '<path d="M0 0V-26" stroke="#4E8A3E" stroke-width="3" stroke-linecap="round"/><path d="M0-8c-8-2-12-7-13-12 6 2 10 5 13 9zM0-14c8-2 12-7 12-13-6 3-10 6-12 10zM0-20c-6-2-9-6-9-10 5 2 8 4 9 7z" fill="#6FB36A" stroke="#3F7A3A" stroke-width=".9"/>';
    else s += '<path d="M0 0V-42" stroke="#5E8F3E" stroke-width="3.2" stroke-linecap="round"/><path d="M0-10c-10-2-14-8-15-14 7 2 12 6 15 10zM0-18c9-2 14-8 14-15-7 3-11 7-14 11zM0-28c-7-2-10-7-10-12 6 2 9 5 10 8zM0-34c6-1 9-5 9-9-5 2-7 4-9 6z" fill="#8DBF5A" stroke="#4E7A33" stroke-width=".9"/><g transform="translate(4 -22) rotate(18)"><ellipse rx="3.8" ry="8.5" fill="#F6C945" stroke="#C98B0A" stroke-width="1.1"/><path d="M-3.6 3c1 6 3 8 4 9 1-1 3-3 3-9" fill="#9CC86A" stroke="#4E8A3E" stroke-width=".8"/></g><path d="M0-42l-4-7M0-42l1-9M0-42l5-6" stroke="#D9B44A" stroke-width="1.8" stroke-linecap="round"/>';
  } else if (type === 'wheat') {
    if (stage === 'growing') s += '<path d="M0 0c-2-6-5-10-8-12M0 0c-1-7-1-12 0-16M0 0c1-6 4-10 7-13M0 0c-3-4-6-6-10-7M0 0c3-4 6-6 10-6" stroke="#5FA464" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    else s += '<g stroke="#C9A040" stroke-width="1.7" stroke-linecap="round"><path d="M-5 0l-3-20M0 0v-24M5 0l3-20M-2 0l-1-22M3 0l1-22"/></g><g fill="#F0C74F" stroke="#B8860B" stroke-width=".7"><ellipse cx="-8" cy="-23" rx="2.3" ry="4.8"/><ellipse cx="0" cy="-28" rx="2.3" ry="4.8"/><ellipse cx="8" cy="-23" rx="2.3" ry="4.8"/><ellipse cx="-3" cy="-26" rx="2.3" ry="4.8"/><ellipse cx="4" cy="-26" rx="2.3" ry="4.8"/></g>';
  } else {
    if (stage === 'growing') s += '<circle cx="-4" cy="-5" r="5.5" fill="#5FA464"/><circle cx="4" cy="-6" r="6" fill="#6FB36A"/><circle cx="0" cy="-10" r="5.5" fill="#7BC27D"/>';
    else s += '<ellipse cx="-7" cy="1" rx="3.6" ry="2.2" fill="#DDAE6E" stroke="#8C5A2B" stroke-width=".8"/><ellipse cx="6" cy="2" rx="3.6" ry="2.2" fill="#DDAE6E" stroke="#8C5A2B" stroke-width=".8"/><circle cx="-6" cy="-7" r="7.5" fill="#5FA464"/><circle cx="6" cy="-8" r="8" fill="#6FB36A"/><circle cx="0" cy="-14" r="7" fill="#86C27A"/><g fill="#F3D47A" stroke="#C98B0A" stroke-width=".6"><circle cx="-6" cy="-12" r="2"/><circle cx="5" cy="-15" r="2"/><circle cx="8" cy="-6" r="2"/></g>';
  }
  return s + '</g>';
}

/** הצמחים של חלקה אחת: ארבעה צמחים באותו שלב. בחלקה פנויה אין צמחים */
export function cropArt(type: CropId, stage: PlotStage, x: number, y: number): string {
  if (stage === 'empty') return '';
  return SPOTS.map(([u, v]) => {
    const [sx, sy] = P(x + u, y + v);
    return plant(type, stage, sx, sy);
  }).join('');
}

/** האדמה של חלקה אחת: משבצת חומה ושלושה תלמים */
export function soilArt(x: number, y: number): string {
  let s = poly(qT(x + .05, y + .05, x + .95, y + .95), '#9B6A47', { stroke: '#6E4429', sw: 1.6, attr: 'class="soil"' });
  [.25, .5, .75].forEach(v => {
    const furrow: Pt[] = [P(x + .12, y + v), P(x + .88, y + v)];
    s += line(furrow, 'rgba(80,45,20,.35)', 1.6);
  });
  return s;
}
