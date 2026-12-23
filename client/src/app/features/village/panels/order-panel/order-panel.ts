import { Component, inject } from '@angular/core';
import { OrdersService } from '../../../../core/services/orders.service';
import { OrderCard } from '../order-card/order-card';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { Order } from '../../../../core/models/order.model';
import { TreeNeeds } from '../tree-needs/tree-needs';
import { TimeLeftPipe } from '../../../../shared/pipes/time-left.pipe';
import { GAME_RULES } from '../../../../core/data/game-config';

@Component({
  imports: [OrderCard, TreeNeeds, TimeLeftPipe], selector: 'app-order-panel',
  templateUrl: './order-panel.html',
  styleUrl: './order-panel.scss'
})

export class OrderPanel {
  private readonly orders = inject(OrdersService);
  private readonly actions = inject(GameActionsService);
  openId: string | null = null;

  toggle(id: string): void {
    this.openId = this.openId === id ? null : id;
  }

  tree(order: Order) {
    return this.orders.needsForOrder(order);
  }
  list() {
    return this.orders.orders();
  }

  /** האם יש במחסן את כל הפריטים של ההזמנה */
  isReady(id: string): boolean {
    return this.orders.shippable().includes(id);
  }
  /**               **/
  ship(id: string): void {
    this.actions.run({ type: 'ship', orderId: id });
  }

  /** האם קבלת ההזמנות מושהית */
  paused(): boolean {
    return this.orders.paused();
  }

  /** האם הלוח מלא */
  full(): boolean {
    return this.orders.orders().length >= GAME_RULES.maxOrders;
  }

  /** כמה זמן נשאר עד ההזמנה הבאה */
  timeLeft(): number | null {
    return this.orders.timeLeftMs();
  }

  /** כפתור השהיה / חידוש */
  togglePause(): void {
    if (this.paused()) {
      this.actions.run({ type: 'resumeOrders' });
    } else {
      this.actions.run({ type: 'pauseOrders' });
    }
  }
}