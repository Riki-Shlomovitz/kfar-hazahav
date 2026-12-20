import { Component, Input, inject } from '@angular/core';
import { BUILDINGS, GAME_RULES, ITEMS } from '../../../../core/data/game-config';
import { BuildingId } from '../../../../core/models/building.model';
import { InventoryService } from '../../../../core/services/inventory.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { ItemId } from '../../../../core/models/item.model';
import { SlotJob } from '../slot-job/slot-job';
import { ProductionService } from '../../../../core/services/production.service';
import { ReadyPulse } from '../../../../shared/directives/ready-pulse.directive';
@Component({
  imports: [SlotJob , ReadyPulse],
  selector: 'app-building-panel',
  styleUrl: './building-panel.scss',
  templateUrl: './building-panel.html',
})
export class BuildingPanel {
  @Input({ required: true }) buildingId!: BuildingId;
  private readonly production = inject(ProductionService);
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


  /** כל מקומות התור: עבודה בכל מקום תפוס, ו-null במקום פנוי */
slots() {
  const jobs = this.production.jobs()[this.buildingId];
  return Array.from({ length: GAME_RULES.maxJobsPerBuilding }, (_, i) => jobs[i] ?? null);
}

/** כמה עבודות מוכנות לאיסוף */
readyCount(): number {
  return this.production.readyJobs()[this.buildingId];
}

collect(): void {
  this.actions.run({ type: 'collect', building: this.buildingId });
}
}
