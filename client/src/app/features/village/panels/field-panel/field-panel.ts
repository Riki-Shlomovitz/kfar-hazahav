import { Component, inject, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { CropId } from '../../../../core/models/crop.model';
import { FieldService } from '../../../../core/services/field.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { BUILDINGS, CROPS, ITEMS } from '../../../../core/data/game-config';
import { BuildingId } from '../../../../core/models/building.model';
import { RouterLink } from '@angular/router';
import { InventoryService } from '../../../../core/services/inventory.service';
import { InteractionService } from '../../../../core/services/interaction.service';
import { ToolUse } from '../../../../core/models/tool.model';
import { ToolDrag } from '../../../../shared/directives/tool-drag.directive';

@Component({
  imports: [RouterLink, ToolDrag],
  selector: 'app-field-panel',
  templateUrl: './field-panel.html',
  styleUrl: './field-panel.scss'
})
export class FieldPanel implements OnInit, OnChanges, OnDestroy {
  /** איזה שדה להציג. מגיע מהאב (PlacePanel) */
  @Input({ required: true }) crop!: CropId;


  private readonly field = inject(FieldService);
  private readonly actions = inject(GameActionsService);
  private readonly inventory = inject(InventoryService);
  private readonly interaction = inject(InteractionService);

  title(): string {
  return CROPS[this.crop].messages.whereItGoes;
}

  ripe(): number {
    return this.field.ripeCount()[this.crop];
  }

  growing(): number {
    return this.field.stages()[this.crop]
      .filter(stage => stage === 'sprout' || stage === 'growing').length;
  }

  empty(): number {
    return this.field.stages()[this.crop]
      .filter(stage => stage === 'empty').length;
  }

  seed() {
    return CROPS[this.crop].seed;
  }

  seedPrice(): number {
    return ITEMS[this.seed()].buy!;
  }
  /** כמה זרעים יש, ואיזה אייקון להציג על השק */
  seeds(): number {
    return this.inventory.count(this.seed());
  }

  seedIcon(): string {
    return ITEMS[this.seed()].icon;
  }

  /** ה-Directive הודיע שעברנו עם כלי מעל חלקה */
  useTool(use: ToolUse): void {
    this.interaction.useTool(use.tool, use.crop, use.index);
  }

  sowAll(): void {
    this.actions.run({ type: 'sowAll', crop: this.crop });
  }

  harvestAll(): void {
    this.actions.run({ type: 'harvestAll', crop: this.crop });
  }

  buySeeds(qty: number): void {
    this.actions.run({ type: 'buy', item: this.seed(), qty });
  }

  ngOnChanges(): void {
    console.log('📥 קיבלתי Input: crop =', this.crop);
    this.interaction.setOpenField(this.crop); // מודיעים למפה איזה שדה פתוח
  }

  ngOnInit(): void {
    console.log('🟢 FieldPanel נוצר');
  }

  ngOnDestroy(): void {
    console.log('🔴 FieldPanel נמחק');
    this.interaction.setOpenField(null);
  }

  targets() {
  const item = CROPS[this.crop].item;
  const result: { id: BuildingId; building: string; product: string; icon: string; qty: number }[] = [];

  for (const id of Object.keys(BUILDINGS) as BuildingId[]) {
    for (const recipe of BUILDINGS[id].recipes) {
      if (recipe.inputs[item]) {
        result.push({ id, building: BUILDINGS[id].name, product: ITEMS[recipe.output].name,
          icon: ITEMS[recipe.output].icon, qty: recipe.inputs[item]! });
      }
    }
  }

  return result;
}
}