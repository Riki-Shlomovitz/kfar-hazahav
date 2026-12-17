import { Injectable, computed, signal } from '@angular/core';

/** מלבן בפיקסלים של המפה (לפני זום) */
export interface CameraBox { x0: number; x1: number; y0: number; y1: number; }

/** מקום שהמצלמה יודעת לטוס אליו: מלבן ותיקון זום */
export interface CameraTarget { box: CameraBox; zoom: number; }

/** תעופה שמתבצעת עכשיו: מתי התחילה, כמה זמן היא נמשכת, ומה לעשות בכל רגע שלה */
interface Flight {
  startedAt: number;
  duration: number;
  apply: (progress: number) => void;
}

/* ---------- מידות הממשק שמסביב למפה (בפיקסלים) ---------- */
const PANEL_WIDTH = 400;  // הפאנל מימין
const TOP_BAR = 76;       // הפס העליון
const DOCK = 108;         // פס הניווט למטה
const MAX_SCALE = 2.6;    // הקירוב המקסימלי

/** האצה והאטה: התעופה מתחילה לאט, מאיצה באמצע ומאטה בסוף */
const ease = (k: number) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/**
 * המצלמה של המפה: איזה חלק מהכפר רואים ובאיזה זום.
 *
 * המצב הוא שלושה מספרים: scale (זום), ו-x, y (כמה הזזנו את המפה).
 * נקודה במפה (wx, wy) מופיעה על המסך במקום: x + wx × scale, y + wy × scale.
 *
 * המצב שמור ב-Signals, כך שכל מי שמציג משהו לפי המצלמה (המפה והשלטים)
 * מתעדכן לבד כשהמצלמה זזה, ורק אז.
 */
@Injectable({ providedIn: 'root' })
export class CameraService {
  /* ---------- מצב ---------- */
  private readonly _scale = signal(.4);
  private readonly _x = signal(0);
  private readonly _y = signal(0);
  readonly scale = this._scale.asReadonly();
  readonly x = this._x.asReadonly();
  readonly y = this._y.asReadonly();

  /** הזום של "כל הכפר". השלטים משתמשים בו כדי להחליט מתי להציג שמות */
  private readonly _overviewScale = signal(.4);
  readonly overviewScale = this._overviewScale.asReadonly();

  /** ה-transform שהמפה שמה על הקבוצה הראשית שלה */
  readonly transform = computed(() =>
    `matrix(${this._scale().toFixed(4)} 0 0 ${this._scale().toFixed(4)} ${this._x().toFixed(1)} ${this._y().toFixed(1)})`
  );

  /* ---------- נתונים פנימיים (לא מוצגים, ולכן לא Signals) ---------- */
  private bounds: CameraBox = { x0: 0, x1: 1, y0: 0, y1: 1 };
  private viewW = 1;
  private viewH = 1;
  private minScale = .3;
  private flight: Flight | null = null;
  private ready = false;
  /** אם ביקשו לטוס לפני שהמפה מוכנה, שומרים את הבקשה לאחר כך */
  private pending: (() => void) | null = null;
  /** משתמשים שביקשו פחות תנועה מקבלים קפיצה מיידית במקום תעופה */
  private readonly reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- הכנה ---------- */

  /**
   * המפה קוראת לזה פעם אחת כשהיא נוצרת, עם גבולות הכפר.
   * בפעם הראשונה המצלמה מתחילה קצת מרחוק, במרכז הכפר.
   */
  init(bounds: CameraBox): void {
    this.bounds = bounds;
    this.measure();
    if (!this.ready) {
      const s = this._overviewScale() * .82;
      this.set(s, this.viewW / 2 - (bounds.x0 + bounds.x1) / 2 * s, this.viewH / 2 - ((bounds.y0 + bounds.y1) / 2 + 30) * s);
      this.ready = true;
    }
    if (this.pending) {
      this.pending();
      this.pending = null;
    }
  }

  /** כשגודל החלון משתנה: מודדים מחדש ומוודאים שהמפה לא יצאה מהמסך */
  resize(): void {
    this.measure();
    this.set(this._scale(), this._x(), this._y());
  }

  /* ---------- תנועה ישירה (גרירה וגלגלת) ---------- */

  /** הזזה למיקום מסוים (בגרירה). עוצר תעופה אם הייתה */
  moveTo(x: number, y: number): void {
    this.flight = null;
    this.set(this._scale(), x, y);
  }

  /**
   * זום סביב נקודה על המסך (מיקום העכבר).
   * הנקודה שמתחת לעכבר נשארת במקום, וכל השאר מתקרב או מתרחק ממנה.
   */
  zoomAt(factor: number, screenX: number, screenY: number): void {
    this.flight = null;
    const s0 = this._scale();
    const s1 = this.clampScale(s0 * factor);
    const x = screenX - (screenX - this._x()) * (s1 / s0);
    const y = screenY - (screenY - this._y()) * (s1 / s0);
    this.set(s1, x, y);
  }

  /** זום מכפתורי + ו-: תעופה קצרה סביב מרכז המסך */
  zoomBy(factor: number): void {
    const cx = this.viewW / 2, cy = this.viewH / 2;
    const s1 = this.clampScale(this._scale() * factor);
    const [wx, wy] = this.toWorld(cx, cy);
    this.flyTo(wx, wy, s1, cx, cy, 350);
  }

  /* ---------- תעופות ---------- */

  /** תעופה למבט על כל הכפר */
  flyOverview(duration = 950): void {
    this.whenReady(() => {
      const b = this.bounds;
      this.flyTo((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + 30, this._overviewScale(), this.viewW / 2, (this.viewH + TOP_BAR - DOCK) / 2 + 10, duration);
    });
  }

  /**
   * תעופה למקום. withPanel = הפאנל פתוח מימין,
   * ולכן מרכזים את המקום בחלק של המסך שנשאר פנוי משמאל לפאנל.
   */
  flyToTarget(target: CameraTarget, withPanel: boolean): void {
    this.whenReady(() => {
      const b = target.box;
      const availW = this.viewW - (withPanel ? PANEL_WIDTH + 30 : 0) - 60;
      const availH = this.viewH - TOP_BAR - DOCK - 40;
      const fit = Math.min(availW / (b.x1 - b.x0), availH / (b.y1 - b.y0)) * .8 * target.zoom;
      const s = Math.max(this._overviewScale(), Math.min(1.5, fit));
      const screenX = withPanel ? (this.viewW - PANEL_WIDTH - 14) / 2 : this.viewW / 2;
      this.flyTo((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, s, screenX, TOP_BAR + availH / 2 + 20);
    });
  }

  /**
   * מקדם את התעופה לפי הזמן. לולאת האנימציה של המפה קוראת לזה בכל פריים.
   * now = הזמן מ-requestAnimationFrame
   */
  step(now: number): void {
    const f = this.flight;
    if (!f) return;
    const k = Math.min(1, (now - f.startedAt) / f.duration);
    f.apply(k);
    if (k >= 1) this.flight = null;
  }

  /* ---------- המרות ---------- */

  /** נקודה במפה → מיקום על המסך */
  toScreen(wx: number, wy: number): [number, number] {
    return [this._x() + wx * this._scale(), this._y() + wy * this._scale()];
  }

  /** מיקום על המסך → נקודה במפה */
  toWorld(sx: number, sy: number): [number, number] {
    return [(sx - this._x()) / this._scale(), (sy - this._y()) / this._scale()];
  }

  /* ---------- עזר פנימי ---------- */

  /**
   * תעופה: הנקודה (wx, wy) במפה עוברת בהדרגה למקום (sx, sy) על המסך, והזום עובר ל-s1.
   * הזום משתנה בקצב לוגריתמי, כדי שהקירוב ייראה אחיד לאורך כל הדרך.
   */
  private flyTo(wx: number, wy: number, s1: number, sx: number, sy: number, duration = 950): void {
    const s0 = this._scale();
    const fromSx = this.viewW / 2, fromSy = this.viewH / 2;   // מרכז המסך עכשיו...
    const [fromWx, fromWy] = this.toWorld(fromSx, fromSy);     // ...ואיזו נקודה במפה נמצאת שם
    const l0 = Math.log(s0), l1 = Math.log(s1);
    this.flight = {
      startedAt: performance.now(),
      duration: this.reduceMotion ? 1 : duration,
      apply: k => {
        const e = ease(k);
        const s = Math.exp(l0 + (l1 - l0) * e);
        const screenX = fromSx + (sx - fromSx) * e, screenY = fromSy + (sy - fromSy) * e;
        const worldX = fromWx + (wx - fromWx) * e, worldY = fromWy + (wy - fromWy) * e;
        this._scale.set(s);
        this._x.set(screenX - worldX * s);
        this._y.set(screenY - worldY * s);
      }
    };
  }

  /** מריץ מיד אם המצלמה מוכנה, ואחרת שומר לרגע שבו המפה תקרא ל-init */
  private whenReady(fn: () => void): void {
    if (this.ready) fn();
    else this.pending = fn;
  }

  /** מודד את החלון ומחשב את הזום המינימלי ואת הזום של "כל הכפר" */
  private measure(): void {
    this.viewW = innerWidth;
    this.viewH = innerHeight;
    const bw = this.bounds.x1 - this.bounds.x0, bh = this.bounds.y1 - this.bounds.y0;
    this.minScale = Math.min(this.viewW / bw, (this.viewH - 40) / bh);
    this._overviewScale.set(Math.min(this.minScale * 1.35, MAX_SCALE));
  }

  private clampScale(s: number): number {
    return Math.min(MAX_SCALE, Math.max(this.minScale, s));
  }

  /** קובע מצב חדש, אחרי שמוודאים שהמפה לא בורחת מהמסך */
  private set(s: number, x: number, y: number): void {
    this._scale.set(s);
    this._x.set(this.clampAxis(x, this.bounds.x0, this.bounds.x1, s, this.viewW));
    this._y.set(this.clampAxis(y, this.bounds.y0, this.bounds.y1, s, this.viewH));
  }

  /**
   * גבולות תנועה בציר אחד.
   * אם הכפר קטן מהמסך: ממרכזים אותו. אחרת: מותר לגרור עד 30% מהמסך מעבר לקצה, ולא יותר.
   */
  private clampAxis(t: number, a0: number, a1: number, s: number, view: number): number {
    const a = a0 * s, b = a1 * s, slack = view * .3;
    if (b - a <= view) return (view - (a + b)) / 2;
    return Math.min(-a + slack, Math.max(view - b - slack, t));
  }
}
