import { Component, Input, inject } from '@angular/core';
import { BUILDINGS, ITEMS } from '../../../../core/data/game-config';
import { BuildingId } from '../../../../core/models/building.model';
import { InventoryService } from '../../../../core/services/inventory.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { ItemId } from '../../../../core/models/item.model';

@Component({
  imports: [],
  selector: 'app-building-panel',
  styleUrl: './building-panel.scss',
  templateUrl: './building-panel.html',
})
export class BuildingPanel {
  @Input({ required: true }) buildingId!: BuildingId;

  private readonly inventory = inject(InventoryService);
  private readonly actions = inject(GameActionsService);
  description(): string {
    return BUILDINGS[this.buildingId].description;
  }

  /** כל המתכונים של המבנה */
  recipes() {
    return BUILDINGS[this.buildingId].recipes;
  }


  itemName(id: ItemId): string {
    return ITEMS[id].name;
  }

  itemIcon(id: ItemId): string {
    return 'assets/icons/sprite.svg#' + ITEMS[id].icon;
  }

  /** לכל חומר גלם: מה הוא, כמה צריך וכמה יש במחסן */
  inputsOf(index: number) {
    const recipe = this.recipes()[index];
    return (Object.entries(recipe.inputs) as [ItemId, number][]).map(([item, need]) => ({
      item,
      need,
      have: this.inventory.count(item)
    }));
  }

  canMake(index: number): boolean {
    return this.inputsOf(index).every(i => i.have >= i.need);
  }

  make(index: number): void {
    this.actions.run({ type: 'make', building: this.buildingId, recipe: index });
  }

}
