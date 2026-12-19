import { Component, inject } from '@angular/core';
import { OrdersService } from '../../../../core/services/orders.service';
import { OrderCard } from '../order-card/order-card';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { Order } from '../../../../core/models/order.model';
import { TreeNeeds } from '../tree-needs/tree-needs';
@Component({
  imports: [OrderCard, TreeNeeds],
  selector: 'app-order-panel',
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

  ship(id: string): void {
    this.actions.run({ type: 'ship', orderId: id });
  }
}