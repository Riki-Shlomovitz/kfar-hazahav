import { Component, inject } from '@angular/core';
import { ITEMS } from '../../../../core/data/game-config';
import { ItemId } from '../../../../core/models/item.model';
import { InventoryService } from '../../../../core/services/inventory.service';
import { FormsModule } from '@angular/forms';
import { GameActionsService } from '../../../../core/services/game-actions.service';
/** איך מחלקים את המלאי לתצוגה: כותרת וסוגי הפריטים שבה */
const GROUPS: { title: string; items: ItemId[] }[] = [
  { title: 'מהשדות', items: ['corn', 'wheat', 'peanut'] },
  { title: 'מהחיות', items: ['milk', 'goatmilk', 'eggs'] },
  { title: 'מוצרים', items: ['flour', 'cornmeal', 'bread', 'cornbread', 'cake', 'yogurt', 'cheese', 'goatcheese', 'popcorn', 'snack'] },
  { title: 'זרעים ומזון', items: ['seed_corn', 'seed_wheat', 'seed_peanut', 'feed'] }
];

@Component({
  imports: [FormsModule],
  selector: 'app-storage-panel',
  styleUrl: './storage-panel.scss',
  templateUrl: './storage-panel.html',
})
export class StoragePanel {

  private readonly inventory = inject(InventoryService);
  private readonly actions = inject(GameActionsService);

  /** הקבוצות שמוצגות, ל-HTML */
  groups = GROUPS;

  /** כמה יחידות יש מהפריט */
  count(item: ItemId): number {
    return this.inventory.count(item);
  }

  /** שם הפריט בעברית */
  name(item: ItemId): string {
    return ITEMS[item].name;
  }

  /** הכתובת של האייקון בספרייה */
  icon(item: ItemId): string {
    return 'assets/icons/sprite.svg#' + ITEMS[item].icon;
  }
  /** הכמות שהשחקנית בחרה למכור בלחיצה אחת. מחוברת לשדה ב-HTML */
  sellQty = 1;

  /** מחיר מכירה של יחידה אחת (0 אם אי אפשר למכור) */
  price(item: ItemId): number {
    return ITEMS[item].price ?? 0;
  }

  /** כמה יחידות באמת יימכרו: הכמות שנבחרה, אבל לא יותר ממה שיש */
  amountFor(item: ItemId): number {
    const wanted = Math.max(1, Math.floor(this.sellQty || 1));
    return Math.min(wanted, this.count(item));
  }

  /** מוכר דרך נקודת הכניסה היחידה של המשחק */
  sell(item: ItemId): void {
    this.actions.run({ type: 'sell', item, qty: this.amountFor(item) });
  }

  /** הפריט שמחכה לאישור. null = אין חלונית פתוחה */
  pending: ItemId | null = null;

  /** לחיצה על כפתור המכירה: פותחת את חלונית האישור */
  ask(item: ItemId): void {
    this.pending = item;
  }

  /** ביטול: סוגרת את החלונית בלי למכור */
  cancel(): void {
    this.pending = null;
  }

  /** אישור: מוכרת, וסוגרת את החלונית */
  confirmSell(): void {
    if (this.pending !== null) {
      this.sell(this.pending);
    }
    this.pending = null;
  }
}
