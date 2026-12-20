import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import { InventoryService } from '../../core/services/inventory.service';
import { CompactNumberPipe } from '../../shared/pipes/compact-numbers.pipe';

@Component({
  imports: [RouterLink, CompactNumberPipe],
  selector: 'app-stats',
  styleUrl: './stats.scss',
  templateUrl: './stats.html',
})
export class Stats implements OnInit {
  private readonly gameState = inject(GameStateService);
  private readonly inventory = inject(InventoryService);

  /** אם נכנסים ישר ל-/stats (למשל אחרי רענון), הכפר עוד לא נטען מהשרת */
  ngOnInit(): void {
    this.gameState.ensureStarted();
  }


  /** הכנסות לכל אחד מ-7 הימים האחרונים, מהישן לחדש */
  days(): { label: string; coins: number }[] {
    const revenue = this.gameState.stats().revenueByDay;
    const result: { label: string; coins: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      result.push({
        label: date.toLocaleDateString('he-IL', { weekday: 'short' }),
        coins: revenue[date.toLocaleDateString('en-CA')] ?? 0
      });
    }
    return result;
  }

  /** סך ההכנסות בשבוע האחרון */
  weekRevenue(): number {
    return this.days().reduce((sum, day) => sum + day.coins, 0);
  }

  /** גובה עמודה באחוזים (0 עד 100), ביחס ליום עם ההכנסה הגבוהה ביותר */
  barHeight(coins: number): number {
    const max = Math.max(...this.days().map(day => day.coins), 1);
    return Math.round((coins / max) * 100);
  }

  /** כמה פריטים יוצרו בסך הכל */
  produced(): number {
    return this.gameState.stats().produced;
  }

  /** כמה הזמנות סופקו */
  delivered(): number {
    return this.gameState.stats().delivered;
  }

  /** הרמה הנוכחית */
  level(): number {
    return this.inventory.level();
  }

  /** שישה הישגים. done = האם הושג */
  achievements(): { title: string; hint: string; done: boolean }[] {
    const s = this.gameState.stats();
    return [
      { title: 'חקלאית מנוסה', hint: 'לזרוע 30 חלקות', done: s.sown >= 30 },
      { title: 'יצרנית מקצועית', hint: 'לייצר 20 מוצרים', done: s.produced >= 20 },
      { title: 'סוחרת בכירה', hint: 'למכור 30 פריטים', done: s.sold >= 30 },
      { title: 'מנהלת מצטיינת', hint: 'להגיע לרמה 5', done: this.inventory.level() >= 5 },
      { title: 'ספקית מהימנה', hint: 'לספק 8 הזמנות', done: s.delivered >= 8 },
      { title: 'בעלת הון', hint: 'להחזיק 1,000 מטבעות', done: this.inventory.coins() >= 1000 }
    ];
  }
}
