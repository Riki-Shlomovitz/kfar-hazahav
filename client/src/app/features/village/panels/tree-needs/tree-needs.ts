import { Component, Input } from '@angular/core';
import { NeedNode } from '../../../../core/models/order.model';
import { RouterLink } from '@angular/router';
import { BUILDINGS, CROPS, ITEMS } from '../../../../core/data/game-config'; @Component({
  imports: [RouterLink],
  selector: 'app-tree-needs',
  templateUrl: './tree-needs.html',
  styleUrl: './tree-needs.scss'
})
export class TreeNeeds {
  @Input({ required: true }) node!: NeedNode;
  
  name(): string {
    return ITEMS[this.node.item].name;
  }

  icon(): string {
    return 'assets/icons/sprite.svg#' + ITEMS[this.node.item].icon;
  }

  shown(): number {
    return Math.min(this.node.have, this.node.need);
  }

  /** לאן הכפתור מוביל: שדה, מבנה, או כלום (למשל זרעים) */
  place(): string | null {
    const p = this.node.producer;
    if (!p) return null;
    return p.type === 'crop' ? 'field-' + p.id : p.id;
  }

  /** שם המקום שעל הכפתור */
  placeName(): string {
    const p = this.node.producer;
    if (!p) return '';
    return p.type === 'crop' ? CROPS[p.id].name : BUILDINGS[p.id].name;
  }
}