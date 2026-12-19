import { Component, EventEmitter, Input, Output, inject } from '@angular/core'; import { Order } from '../../../../core/models/order.model';
import { ITEMS } from '../../../../core/data/game-config';
import { ItemId } from '../../../../core/models/item.model';
import { InventoryService } from '../../../../core/services/inventory.service';

@Component({
  selector: 'app-order-card',
  templateUrl: './order-card.html',
  styleUrl: './order-card.scss'
})
export class OrderCard {
  @Input({ required: true }) order!: Order;

  /** האם יש במחסן את כל הפריטים. האב מחשב ושולח */
  @Input() ready = false;

  /** לחיצה על "שליחה": משדר לאב את מזהה ההזמנה */
  @Output() ship = new EventEmitter<string>();

  @Input() open = false;
  
  @Output() toggleTree = new EventEmitter<string>();

  onToggle(): void {
    this.toggleTree.emit(this.order.id);
  }
  onShip(): void {
    this.ship.emit(this.order.id);
  }
  private readonly inventory = inject(InventoryService);

  /** שורה לכל פריט בהזמנה */
  lines() {
    return (Object.entries(this.order.items) as [ItemId, number][]).map(([item, qty]) => ({
      item,
      qty,
      name: ITEMS[item].name,
      icon: 'assets/icons/sprite.svg#' + ITEMS[item].icon,
      have: this.inventory.count(item)
    }));
  }
}