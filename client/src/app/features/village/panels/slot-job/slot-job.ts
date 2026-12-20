import { Component, Input, OnChanges, inject } from '@angular/core';
import { BUILDINGS, ITEMS } from '../../../../core/data/game-config';
import { BuildingId } from '../../../../core/models/building.model';
import { ProductionJob } from '../../../../core/models/job.model';
import { GameClockService } from '../../../../core/services/game-clock.service';
import { ReadyPulse } from '../../../../shared/directives/ready-pulse.directive';
@Component({
  imports:[ReadyPulse],
  selector: 'app-slot-job',
  templateUrl: './slot-job.html',
  styleUrl: './slot-job.scss'
})
export class SlotJob implements OnChanges {
  /** העבודה במקום הזה בתור, או null אם המקום פנוי */
  @Input() job: ProductionJob | null = null;
  /** באיזה מבנה אנחנו, כדי למצוא את המתכון */
  @Input({ required: true }) building!: BuildingId;

  private readonly clock = inject(GameClockService);

  name = '';
  icon = '';

  /** רץ כשהעבודה במקום הזה מתחלפת: שולף את שם המוצר והאייקון שלו */
  ngOnChanges(): void {
    if (!this.job) {
      this.name = '';
      this.icon = '';
      return;
    }
    const recipe = BUILDINGS[this.building].recipes[this.job.recipeIndex];
    this.name = ITEMS[recipe.output].name;
    this.icon = 'assets/icons/sprite.svg#' + ITEMS[recipe.output].icon;
  }

  /** אחוז ההתקדמות, בין 0 ל-100. מחושב מחדש בכל תקתוק של השעון */
  progress(): number {
    if (!this.job) return 0;
    const total = this.job.finishesAt - this.job.startedAt;
    const passed = this.clock.now() - this.job.startedAt;
    return Math.min(100, Math.max(0, (passed / total) * 100));
  }

  isDone(): boolean {
    return !!this.job && this.clock.now() >= this.job.finishesAt;
  }

  /** הטקסט מתחת לפס: מוכן, ממתין, או כמה זמן נשאר */
  status(): string {
    if (!this.job) return '';
    const now = this.clock.now();
    if (now >= this.job.finishesAt) return 'מוכן לאיסוף';
    if (now < this.job.startedAt) return 'ממתין בתור';
    return Math.ceil((this.job.finishesAt - now) / 1000) + ' שניות';
  }
}