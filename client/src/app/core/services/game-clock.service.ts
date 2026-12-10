import { Injectable, OnDestroy, signal } from '@angular/core';

/**
 * שעון אחד לכל המשחק.
 * מתקתק כל 250 מילישניות ומעדכן את now.
 * כל מה שתלוי בזמן (שלב גידול של חלקה, התקדמות ייצור, טיימר הזמנות)
 * מחושב מ-now, ולכן מתעדכן לבד בכל תקתוק.
 */
@Injectable({ providedIn: 'root' })
export class GameClockService implements OnDestroy {
  /** כל כמה מילישניות השעון מתקתק */
  private readonly TICK_MS = 250;

  /** הערך הפנימי. רק השעון עצמו משנה אותו */
  private readonly _now = signal(Date.now());

  /** השעה הנוכחית (מילישניות מ-1970). שאר הקוד רק קורא ממנו */
  readonly now = this._now.asReadonly();

  private readonly timerId = setInterval(() => this._now.set(Date.now()), this.TICK_MS);

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }
}
