import { Component, inject } from '@angular/core';
import { InventoryService } from '../../../core/services/inventory.service';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { OrdersService } from '../../../core/services/orders.service';
@Component({
  imports: [RouterLink],
  selector: 'app-hud',
  styleUrl: './hud.scss',
  templateUrl: './hud.html',
})
export class Hud {
  private readonly inventory = inject(InventoryService);
  private readonly auth = inject(AuthService);
  private readonly orders = inject(OrdersService);
  private readonly router = inject(Router);

  coins(): number {
    return this.inventory.coins();
  }

  level(): number {
    return this.inventory.level();
  }

  /** כמה אחוזים מפס הניסיון מלאים (0 עד 100) */
  xpPercent(): number {
    return Math.round(this.inventory.xpProgress() * 100);
  }

  /** כמה יחידות יש במחסן בסך הכל */
  total(): number {
    return this.inventory.totalItems();
  }
  /** שם המשתמשת המחוברת */
  userName(): string {
    return this.auth.user()?.name ?? '';
  }

  /** כמה הזמנות פתוחות יש בלוח */
  ordersCount(): number {
    return this.orders.orders().length;
  }

  /** הטקסט ליד פס הניסיון, למשל 45/145 */
  xpText(): string {
    return this.inventory.xp() + '/' + this.inventory.xpToNextLevel();
  }

  /** יציאה: מוחקת את החיבור וחוזרת למסך הכניסה */
  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
