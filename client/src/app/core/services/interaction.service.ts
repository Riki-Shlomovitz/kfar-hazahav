import { Injectable, signal } from '@angular/core';

/**
 * מה העכבר עושה עכשיו על המפה.
 * המפה כותבת לכאן, ורכיבים אחרים (כמו השלטים) קוראים.
 * כך שני רכיבים שלא מכירים זה את זה חולקים מידע בלי להעביר אותו דרך ההורה.
 *
 * בשלב 6 יתווסף לכאן גם מצב הגרירה (שק זרעים או מגל).
 */
@Injectable({ providedIn: 'root' })
export class InteractionService {
  /** המקום שהעכבר נמצא מעליו (למשל 'mill'), או null */
  private readonly _hovered = signal<string | null>(null);
  readonly hovered = this._hovered.asReadonly();

  setHovered(id: string | null): void {
    this._hovered.set(id);
  }
}
