import { Component, inject, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { CropId } from '../../../../core/models/crop.model';
import { FieldService } from '../../../../core/services/field.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { CROPS, ITEMS } from '../../../../core/data/game-config';

@Component({
  selector: 'app-field-panel',
  templateUrl: './field-panel.html',
  styleUrl: './field-panel.css'
})
export class FieldPanel implements OnInit, OnChanges, OnDestroy {
  /** איזה שדה להציג. מגיע מהאב (PlacePanel) */
  @Input({ required: true }) crop!: CropId;

  private readonly field = inject(FieldService);
  private readonly actions = inject(GameActionsService);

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

  buySeeds(qty: number): void {
    this.actions.run({ type: 'buy', item: this.seed(), qty });
  }

  sowAll(): void {
    this.actions.run({ type: 'sowAll', crop: this.crop });
  }

  harvestAll(): void {
    this.actions.run({ type: 'harvestAll', crop: this.crop });
  }

  ngOnChanges(): void {
    console.log('📥 קיבלתי Input: crop =', this.crop);
  }

  ngOnInit(): void {
    console.log('🟢 FieldPanel נוצר');
  }

  ngOnDestroy(): void {
    console.log('🔴 FieldPanel נמחק');
  }
}