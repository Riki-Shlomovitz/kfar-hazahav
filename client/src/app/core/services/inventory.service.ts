import { Injectable, computed, signal } from '@angular/core';
import { Inventory, ItemId } from '../models/item.model';
import { GameState } from '../models/game-state.model';
import { GAME_RULES } from '../data/game-config';

/**
 * מלאי, מטבעות, ניסיון ורמה.
 * מחזיק את הנתונים כ-signals, ומחשב מהם ערכים נגזרים עם computed.
 * רק GameActionsService קורא לפונקציות שמשנות מצב (add, remove, addXp...).
 * רכיבי המסך רק קוראים את ה-signals.
 */
@Injectable({ providedIn: 'root' })
export class InventoryService {
  /* ---------- מצב פנימי: רק ה-Service משנה ---------- */
  private readonly _items = signal<Inventory>({});
  private readonly _coins = signal(0);
  private readonly _xp = signal(0);
  private readonly _level = signal(1);

  /* ---------- חשיפה החוצה: לקריאה בלבד ---------- */
  readonly items = this._items.asReadonly();
  readonly coins = this._coins.asReadonly();
  readonly xp = this._xp.asReadonly();
  readonly level = this._level.asReadonly();

  /* ---------- ערכים מחושבים (computed) ---------- */

  /** כמה נקודות ניסיון צריך כדי לעבור מהרמה הנוכחית לבאה */
  readonly xpToNextLevel = computed(
    () => GAME_RULES.levelBaseXp + GAME_RULES.levelStepXp * this._level()
  );

  /** התקדמות לרמה הבאה, מספר בין 0 ל-1. משמש את פס הניסיון */
  readonly xpProgress = computed(() => this._xp() / this.xpToNextLevel());

  /** סך כל היחידות במחסן. מוצג בפס העליון */
  readonly totalItems = computed(() =>
    Object.values(this._items()).reduce((sum, qty) => sum + (qty ?? 0), 0)
  );

  /* ---------- קריאה ---------- */

  /** כמה יחידות יש מפריט אחד (0 אם אין בכלל) */
  count(item: ItemId): number {
    return this._items()[item] ?? 0;
  }

  /** האם יש במחסן את כל הפריטים בכמויות שהתבקשו */
  has(needs: Inventory): boolean {
    return this.entries(needs).every(([item, qty]) => this.count(item) >= qty);
  }

  /* ---------- שינוי מלאי ---------- */

  /** מוסיף כמות של פריט אחד */
  add(item: ItemId, qty: number): void {
    this._items.update(inv => ({ ...inv, [item]: (inv[item] ?? 0) + qty }));
  }

  /** מוריד כמה פריטים יחד. אם חסר משהו, לא מוריד כלום ומחזיר false */
  remove(needs: Inventory): boolean {
    if (!this.has(needs)) return false;
    this._items.update(inv => {
      const next = { ...inv };
      for (const [item, qty] of this.entries(needs)) {
        next[item] = (next[item] ?? 0) - qty;
      }
      return next;
    });
    return true;
  }

  /* ---------- מטבעות ---------- */

  addCoins(amount: number): void {
    this._coins.update(c => c + amount);
  }

  /** מוריד מטבעות. אם אין מספיק, לא מוריד ומחזיר false */
  spendCoins(amount: number): boolean {
    if (this._coins() < amount) return false;
    this._coins.update(c => c - amount);
    return true;
  }

  /* ---------- ניסיון ורמה ---------- */

  /**
   * מוסיף נקודות ניסיון, ומעלה רמה כשצוברים מספיק.
   * מחזיר כמה רמות עלו (בדרך כלל 0 או 1), כדי שאפשר יהיה להציג חלון עליית רמה.
   */
  addXp(amount: number): number {
    let xp = this._xp() + amount;
    let level = this._level();
    let levelsGained = 0;
//במידה ויש מספיק ניסיון כדי לעלות יותר מרמה אחת, הלולאה תמשיך עד שלא נשאר מספיק ניסיון לרמה הבאה
    while (xp >= GAME_RULES.levelBaseXp + GAME_RULES.levelStepXp * level) {
      xp -= GAME_RULES.levelBaseXp + GAME_RULES.levelStepXp * level;
      level++;
      levelsGained++;
    }
//עדכון ה-signals עם הערכים החדשים
    this._xp.set(xp);
    this._level.set(level);
    if (levelsGained > 0) {
      this.addCoins(GAME_RULES.levelUpBonusCoins * levelsGained);
    }
    return levelsGained;
  }

  /* ---------- שמירה וטעינה ---------- */

  /** טוען ערכים מהמצב השמור. GameStateService קורא לזה בטעינת הכפר */
  load(state: Pick<GameState, 'inventory' | 'coins' | 'xp' | 'level'>): void {
    this._items.set({ ...state.inventory });
    this._coins.set(state.coins);
    this._xp.set(state.xp);
    this._level.set(state.level);
  }

  /* ---------- עזר פנימי ---------- */

  /** הופך אובייקט כמויות לרשימה של [פריט, כמות], עם הטיפוסים הנכונים */
  private entries(inv: Inventory): [ItemId, number][] {
    return Object.entries(inv) as [ItemId, number][];
  }
}
