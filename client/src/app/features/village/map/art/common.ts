/*
 * common.ts : עזרים משותפים לכל קבצי האיור
 */
import { P, f1 } from '../iso';

/** הנתיב לקובץ האיקונים. כל איקון נשלף ממנו לפי המזהה שלו, למשל i-bread */
export const SPRITE = 'assets/icons/sprite.svg#';

/** איקון מקובץ האיקונים, כאלמנט SVG בגודל ובמיקום שביקשנו */
export function icon(id: string, x: number, y: number, size: number, extra = ''): string {
  return `<use href="${SPRITE}${id}" x="${f1(x)}" y="${f1(y)}" width="${size}" height="${size}"${extra ? ' ' + extra : ''}/>`;
}

/* ---------- מספרים אקראיים קבועים ---------- */
/*
 * מחולל אקראי עם "זרע" קבוע: בכל טעינה יוצאים אותם מספרים בדיוק.
 * כך העצים והפרחים תמיד באותו מקום, והכפר נראה זהה בכל כניסה.
 */
let seed = 11;
export function resetRandom(): void {
  seed = 11;
}
export function rnd(): number {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

/* ---------- מטרות לחיצה ---------- */
/**
 * עוטף איור בקבוצה שאפשר ללחוץ עליה.
 * data-target הוא שם המקום (למשל mill). המפה קוראת אותו בלחיצה ומשנה את הכתובת.
 */
export function target(id: string, inner: string, cls = ''): string {
  return `<g class="tgt ${cls}" data-target="${id}"><g class="art">${inner}</g></g>`;
}

/* ---------- עוגנים: נקודות שהמצלמה טסה אליהן ושהשלט מוצג מעליהן ---------- */
export interface Box { x0: number; x1: number; y0: number; y1: number; }

export interface Anchor {
  id: string;       // שם המקום, למשל mill
  label: string;    // הטקסט בשלט, למשל "הטחנה"
  lx: number;       // נקודת השלט על המפה (בפיקסלים של המפה, לפני זום)
  ly: number;
  box: Box;         // המלבן שמקיף את המקום. המצלמה מתאימה את הזום אליו
  zoom: number;     // תיקון זום למקום מסוים (קטן מ-1 = פחות קירוב)
}

/**
 * מחשב עוגן למקום שתופס מלבן בשטח (x, y, רוחב w, עומק d) ובגובה h.
 * השלט יושב מעל מרכז המקום, בגובה h.
 */
export function makeAnchor(id: string, label: string, x: number, y: number, w: number, d: number, h: number, zoom = 1): Anchor {
  const corners = [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)];
  const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
  const top = P(x + w / 2, y + d / 2, h);
  return {
    id, label, lx: top[0], ly: top[1], zoom,
    box: { x0: Math.min(...xs) - 30, x1: Math.max(...xs) + 30, y0: Math.min(...ys) - h - 20, y1: Math.max(...ys) + 30 }
  };
}
