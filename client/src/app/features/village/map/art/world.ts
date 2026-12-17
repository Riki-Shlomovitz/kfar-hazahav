/*
 * world.ts : מרכיב את כל הכפר מכל קבצי האיור.
 * הכפר נבנה פעם אחת בלבד (בכניסה הראשונה למפה) ונשמר, כי הנוף לא משתנה.
 */
import { P, defsSvg } from '../iso';
import { CROPS, ITEMS } from '../../../../core/data/game-config';
import { CropId } from '../../../../core/models/crop.model';
import { Anchor, Box, makeAnchor, resetRandom, rnd, target } from './common';
import { E, N, ground } from './ground';
import { bush, crate, fenceSeg, hay, lamp, sign, tree } from './props';
import {
  bakery, barn, board, coop, dairy, factory, goatShed, house, market, mill, tractor, truck, warehouse, well
} from './buildings';

/** חלקה אחת במפה: לאיזה שדה היא שייכת, המספר שלה, והמיקום שלה בשטח */
export interface PlotCell {
  crop: CropId;
  index: number;
  x: number;
  y: number;
}

/** כל מה שהמפה צריכה כדי לצייר את הכפר */
export interface VillageWorld {
  defs: string;                      // מעברי צבע משותפים
  ground: string;                    // הקרקע
  objects: string;                   // כל המבנים, העצים והגדרות, ממוינים מהרחוק לקרוב
  truck: string;                     // המשאית (בשכבה נפרדת)
  plots: Record<CropId, PlotCell[]>; // החלקות של כל שדה, ממוינות מהרחוקה לקרובה
  anchors: Record<string, Anchor>;   // העוגנים של המקומות (שלטים ותעופת מצלמה)
  bounds: Box;                       // גבולות הכפר כולו
}

/* ---------- רשימת הציור ---------- */
/*
 * כל אובייקט נכנס לרשימה עם מפתח עומק (key).
 * בסוף ממיינים לפי המפתח ומציירים מהקטן לגדול: מה שרחוק (x+y קטן) מצויר ראשון,
 * ומה שקרוב מצויר אחריו ומסתיר אותו. זה "אלגוריתם הצייר".
 */
let objs: { key: number; svg: string }[] = [];
let anchors: Record<string, Anchor> = {};
const add = (key: number, svg: string) => objs.push({ key, svg });
const anchor = (a: Anchor) => { anchors[a.id] = a; };

/** השדות: רק השלט שליד השדה והעוגן. החלקות עצמן מצוירות ב-PlotComponent */
function fieldSigns(): void {
  for (const [id, C] of Object.entries(CROPS)) {
    add(C.x + C.y + C.width / 2 + C.depth / 2, sign(C.x - .7, C.y + C.depth - .3, ITEMS[C.item].icon));
    anchor(makeAnchor('field-' + id, C.name, C.x, C.y, C.width, C.depth, 40));
  }
}

/** המכלאות: גדרות, ומקום ריק לחיות (המפה מוסיפה אותן לקבוצות pen-*) */
function pens(): void {
  // פרות
  add(31, fenceSeg([22.6, 5], [30.4, 5]) + fenceSeg([22.6, 5], [22.6, 8.7]));
  add(33.2, '<g id="pen-cows"></g>');
  add(35.5, fenceSeg([22.6, 8.7], [25.8, 8.7]) + fenceSeg([27, 8.7], [30.4, 8.7]) + fenceSeg([30.4, 5], [30.4, 8.7]));
  // עיזים
  add(33.4, fenceSeg([22, 11.4], [28.2, 11.4]) + fenceSeg([22, 11.4], [22, 12.9]) + fenceSeg([22, 13.9], [22, 16.8]));
  add(36, target('goats', goatShed(22.4, 11.7)));
  add(38.2, '<g id="pen-goats" class="tgt" data-target="goats"></g>');
  add(45, fenceSeg([22, 16.8], [28.2, 16.8]) + fenceSeg([28.2, 11.4], [28.2, 16.8]));
  anchor(makeAnchor('goats', 'דיר העיזים', 22, 11.4, 6.2, 5.4, 80));
  // תרנגולות
  add(40.4, fenceSeg([22, 18.4], [27.4, 18.4]) + fenceSeg([22, 18.4], [22, 19.9]) + fenceSeg([22, 20.7], [22, 23.8]));
  add(42.8, target('coop', coop(22.4, 18.7)));
  add(44.4, '<g id="pen-chickens" class="tgt" data-target="coop"></g>');
  add(51.2, fenceSeg([22, 23.8], [27.4, 23.8]) + fenceSeg([27.4, 18.4], [27.4, 23.8]));
  anchor(makeAnchor('coop', 'הלול', 22, 18.4, 5.4, 5.4, 70));
  // ברווזים בבריכה
  add(33.3, '<g id="pen-ducks"></g>');
}

/** בונה את כל הכפר. רץ פעם אחת */
function build(): VillageWorld {
  objs = [];
  anchors = {};
  resetRandom();

  const g = ground();
  fieldSigns();

  // המבנים. המספר הראשון הוא מפתח העומק, ואחריו העוגן: מיקום, גודל וגובה השלט
  add(29, target('bakery', bakery(13.6, 4.8)));            anchor(makeAnchor('bakery', 'המאפייה', 13.6, 4.8, 3, 3, 130));
  add(31.4, target('dairy', dairy(18.6, 4.8)));            anchor(makeAnchor('dairy', 'המחלבה', 18.6, 4.8, 3.6, 3, 115));
  add(27.6, target('mill', mill(13.4, 12.2)));             anchor(makeAnchor('mill', 'הטחנה', 13.4, 12.2, 2, 2, 175, .9));
  add(33.2, target('factory', factory(13.4, 17.8)));       anchor(makeAnchor('factory', 'מפעל החטיפים', 13.4, 17.8, 3, 3, 160));
  add(41.4, target('warehouse', warehouse(17.6, 21.2)));   anchor(makeAnchor('warehouse', 'המחסן', 17.6, 21.2, 3, 3, 100));
  add(28.6, target('barn', barn(24.2, 1.2)));              anchor(makeAnchor('barn', 'הרפת', 23, 1.2, 7.4, 7.5, 125));
  add(24.6, target('tractor', tractor(8.75, 15.4)));       anchor(makeAnchor('tractor', 'הטרקטור', 8.75, 15.4, .7, 1.5, 70, .55));
  add(41.6, target('orders', market(13.4, 27.3)));
  add(46, target('orders', board(16.9, 27.9)));            anchor(makeAnchor('orders', 'לוח ההזמנות', 13.4, 27.3, 5, 1.8, 95));
  pens();

  // בתי מגורים
  add(4.2, house(1, 1.2, 2, 2, 44, '#F3E6C8', '#C5623A', 'x', { chimney: true, flowers: '#F2A7B8' }));
  add(7.4, house(4.6, .8, 2.2, 2, 46, '#E7EFE3', '#5E8F4E', 'y', { flowers: '#fff' }));
  add(11.2, house(8, 1.2, 2, 2, 42, '#EAF0F5', '#4C7FA6', 'x', { chimney: true }));
  add(8.3, house(1, 5.2, 2, 2.2, 44, '#F7E1D0', '#8E5A3B', 'y', { flowers: '#F3D47A' }));
  add(16.4, house(7.8, 6.6, 2, 2, 42, '#F3E6C8', '#C5623A', 'y', { flowers: '#F2A7B8' }));
  add(12.2, house(1.6, 8.8, 2, 1.8, 40, '#EEF2F4', '#7C8F55', 'x'));
  add(15.6, house(13.4, .6, 2, 2.2, 44, '#F7E1D0', '#C5623A', 'y', { chimney: true }));
  add(19.4, house(17.4, .8, 2.4, 2.2, 48, '#F3E6C8', '#4C7FA6', 'x', { flowers: '#fff' }));
  add(43.6, house(29.4, 12.2, 2, 2, 42, '#E7EFE3', '#C5623A', 'x', { chimney: true }));
  add(50.6, house(29.4, 19.2, 2, 2, 42, '#F7E1D0', '#5E8F4E', 'y'));

  // באר, פנסים, קש וארגזים
  add(11.2, well(5.6, 5.6));
  add(10.5, lamp(7.3, 4.2)); add(13, lamp(10.6, 12)); add(23, lamp(12.6, 10.6)); add(36, lamp(12.6, 24.6)); add(40, lamp(21.4, 25.2));
  add(23, hay(9.8, 13.2)); add(30, hay(10, 19.6)); add(31, hay(9.6, 21.2)); add(27.4, crate(9.9, 17.6, 'i-corn'));

  // עצים בשוליים
  for (let x = -2; x <= N + 1; x += 2.1 + rnd() * .8) add(x - 1.6, tree(x, -1.7, .9 + rnd() * .35, rnd() < .4 ? 'pine' : 'round'));
  for (let y = .2; y <= N + 1; y += 2.2 + rnd() * .9) add(y - 1.6, tree(-1.7, y, .9 + rnd() * .35, rnd() < .4 ? 'pine' : 'round'));
  for (let y = 2; y <= N; y += 4.5) add(N + 1.6 + y, tree(N + 1.6, y, .9, 'pine'));
  for (let x = 3; x <= N; x += 5) add(N + 1.6 + x, tree(x, N + 1.6, .85, 'round'));
  // מטעים
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x = 2 + i * 2, y = 26.6 + j * 1.9;
    add(x + y, tree(x, y, .8, (i + j) % 2 ? 'fruit' : 'citrus'));
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = 22.4 + i * 2.2, y = 28.4 + j * 2;
    add(x + y, tree(x, y, .82, 'fruit'));
  }
  // עצים ושיחים בודדים
  ([[20.9, 11], [21, 17.4], [16.6, 10.9], [10.2, 3.6], [3.4, 3.6], [12.1, 3.2], [21.6, 1.4], [29.2, 9.8], [29.8, 16.4], [29.8, 23.6], [24.2, 25], [12.4, 16.2], [16.4, 24.4], [10, 24.4], [20.3, 18.4]] as const)
    .forEach(([x, y], k) => add(x + y, tree(x, y, .82 + (k % 3) * .1, k % 4 === 0 ? 'pine' : 'round')));
  ([[3.8, 7.6], [9.4, 9.6], [20, 10.9], [16, 11], [21.6, 24.2], [17.2, 18.6], [12.7, 21.4], [28.6, 24.6], [8.8, 25.4]] as const)
    .forEach(([x, y], k) => add(x + y, bush(x, y, .9, k % 2 ? '#F2A7B8' : '#fff')));

  // מיון מהרחוק לקרוב
  objs.sort((p, q) => p.key - q.key);

  // החלקות של כל שדה, ממוינות כך שהחלקות האחוריות מצוירות קודם
  const plots = {} as Record<CropId, PlotCell[]>;
  for (const [id, C] of Object.entries(CROPS) as [CropId, typeof CROPS[CropId]][]) {
    const cells: PlotCell[] = [];
    for (let j = 0; j < C.depth; j++) {
      for (let i = 0; i < C.width; i++) {
        cells.push({ crop: id, index: j * C.width + i, x: C.x + i, y: C.y + j });
      }
    }
    cells.sort((p, q) => (p.x + p.y) - (q.x + q.y));
    plots[id] = cells;
  }

  const truckSvg = truck(19.6, 25.7);
  const bounds: Box = {
    x0: P(-E, N + E)[0] - 60, x1: P(N + E, -E)[0] + 60,
    y0: P(-E, -E)[1] - 200, y1: P(N + E, N + E)[1] + 80
  };

  return {
    defs: defsSvg(), // אחרון, אחרי שכל הציורים הוסיפו את מעברי הצבע שלהם
    ground: g,
    objects: objs.map(o => o.svg).join(''),
    truck: truckSvg,
    plots,
    anchors,
    bounds
  };
}

let world: VillageWorld | null = null;

/** מחזיר את הכפר. בפעם הראשונה בונה אותו, ובפעמים הבאות מחזיר את מה שכבר נבנה */
export function getVillage(): VillageWorld {
  if (!world) world = build();
  return world;
}
