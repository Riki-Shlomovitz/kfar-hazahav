import { Injectable, signal } from '@angular/core';
import { Toast, ToastAction, ToastKind } from '../models/toast.model';

@Injectable({ providedIn: 'root' })
export class ToastService {
  /* ---------- קבועים ---------- */
  private readonly MAX_TOASTS = 3;      // כמה הודעות מוצגות בו-זמנית
  private readonly TOAST_MS = 4000;     // אחרי כמה זמן הודעה נעלמת

  /* ---------- חלק 1: מצב ---------- */
  // מונה למזהים: מתחיל ב-1
  // Signal פרטי עם רשימת הודעות (מתחיל ריק)
  // גרסה ציבורית לקריאה בלבד
    private nextId = 1;
    private readonly _toasts = signal<Toast[]>([]);
    readonly toasts = this._toasts.asReadonly();



  /* ---------- חלק 2: הסרה ---------- */
  /** מסיר הודעה לפי המזהה שלה */
  dismiss(id: number): void {
    this._toasts.update(toasts => toasts.filter(t => t.id !== id));
  }

  /* ---------- חלק 3: הוספה ---------- */
  /** מוסיף הודעה, ומחזיר את המזהה שלה */
  show(text: string, kind: ToastKind = 'info', action?: ToastAction): number {
    const id = this.nextId++;
    const newToast: Toast = { id, text, kind, action };
    this._toasts.update(toasts => [...toasts, newToast]);
    // אם יש יותר מדי הודעות, מסיר את הראשונה
    if (this._toasts().length > this.MAX_TOASTS) {
      this._toasts.update(toasts => toasts.slice(1));
    }
    setTimeout(() => this.dismiss(id), this.TOAST_MS);
    return id;
  }
}