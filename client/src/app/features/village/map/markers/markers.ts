import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { BUILDINGS, CROPS, ITEMS } from '../../../../core/data/game-config';
import { BuildingId } from '../../../../core/models/building.model';
import { CropId } from '../../../../core/models/crop.model';
import { CameraService } from '../../../../core/services/camera.service';
import { FieldService } from '../../../../core/services/field.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { GameClockService } from '../../../../core/services/game-clock.service';
import { InteractionService } from '../../../../core/services/interaction.service';
import { OrdersService } from '../../../../core/services/orders.service';
import { ProductionService } from '../../../../core/services/production.service';
import { getVillage } from '../art/world';

/**
 * תג מצב מעל מקום:
 * ripe   = יש חלקות בשלות בשדה (זהב)
 * ready  = יש מוצר מוכן לאיסוף במבנה (ירוק, לחיצה אוספת)
 * work   = המבנה עובד עכשיו (טבעת שמתמלאת)
 * orders = מספר ההזמנות בלוח (אדום כשיש הזמנה מוכנה למשלוח)
 */
export interface Bubble {
  kind: 'ripe' | 'ready' | 'work' | 'orders';
  icon: string;
  text?: string;
  progress?: number; // 0 עד 100
  hot?: boolean;
}

/**
 * שכבת השלטים מעל המפה: שם כל מקום ותג המצב שלו.
 * זו שכבת HTML רגילה (לא SVG), שיושבת מעל המפה.
 * כל שלט "נדבק" לנקודה שלו במפה: המיקום מחושב מהמצלמה, ומתעדכן כשהמצלמה זזה.
 */
@Component({
  selector: 'app-map-markers',
  templateUrl: './markers.html',
  styleUrl: './markers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MapMarkers {
  /** לחיצה על שלט. שולחת את מזהה המקום */
  readonly targetClick = output<string>();

  private readonly camera = inject(CameraService);
  private readonly interaction = inject(InteractionService);
  private readonly clock = inject(GameClockService);
  private readonly field = inject(FieldService);
  private readonly production = inject(ProductionService);
  private readonly orders = inject(OrdersService);
  private readonly actions = inject(GameActionsService);

  protected readonly anchors = Object.values(getVillage().anchors);
  protected readonly hovered = this.interaction.hovered;

  /** מרחוק מציגים את כל השמות. מקרוב רק את השם של המקום שהעכבר מעליו */
  protected readonly showAll = computed(() => this.camera.scale() < this.camera.overviewScale() * 1.6);

  /** המיקום של כל שלט על המסך, לפי המצלמה */
  protected readonly positions = computed(() => {
    const s = this.camera.scale(), x = this.camera.x(), y = this.camera.y();
    const result: Record<string, string> = {};
    for (const a of this.anchors) {
      result[a.id] = `translate(${(x + a.lx * s).toFixed(1)}px, ${(y + a.ly * s).toFixed(1)}px)`;
    }
    return result;
  });

  /** תג המצב של כל מקום (או null כשאין מה להראות) */
  protected readonly bubbles = computed(() => {
    const result: Record<string, Bubble | null> = {};
    for (const a of this.anchors) result[a.id] = this.bubbleFor(a.id);
    return result;
  });

  /** הנתיב לאיקון בקובץ האיקונים */
  protected iconHref(id: string): string {
    return 'assets/icons/sprite.svg#' + id;
  }

  /** לחיצה על תג: במבנה עם מוצר מוכן אוספים מיד, ובכל מקרה אחר נכנסים למקום */
  protected bubbleClick(id: string, bubble: Bubble): void {
    if (bubble.kind === 'ready') {
      this.actions.run({ type: 'collect', building: id as BuildingId });
      return;
    }
    this.targetClick.emit(id);
  }

  /* ---------- עזר פנימי ---------- */

  private bubbleFor(id: string): Bubble | null {
    // שדה: כמה חלקות בשלות
    if (id.startsWith('field-')) {
      const crop = id.slice(6) as CropId;
      const ripe = this.field.ripeCount()[crop];
      return ripe ? { kind: 'ripe', icon: ITEMS[CROPS[crop].item].icon, text: String(ripe) } : null;
    }

    // מבנה: מוכן לאיסוף, או עובד עכשיו
    if (id in BUILDINGS) {
      const b = id as BuildingId;
      const now = this.clock.now();
      const jobs = this.production.jobs()[b];
      const recipes = BUILDINGS[b].recipes;
      const ready = jobs.filter(j => j.finishesAt <= now);
      if (ready.length) {
        return {
          kind: 'ready',
          icon: ITEMS[recipes[ready[0].recipeIndex].output].icon,
          text: ready.length > 1 ? '×' + ready.length : ''
        };
      }
      const active = jobs.find(j => j.startedAt <= now && j.finishesAt > now);
      if (active) {
        const progress = (now - active.startedAt) / (active.finishesAt - active.startedAt) * 100;
        return { kind: 'work', icon: ITEMS[recipes[active.recipeIndex].output].icon, progress: Math.round(progress) };
      }
      return null;
    }

    // לוח ההזמנות: כמה הזמנות מוכנות למשלוח, ואם אין, כמה הזמנות יש בכלל
    if (id === 'orders') {
      const ready = this.orders.shippable().length;
      const all = this.orders.orders().length;
      if (!ready && !all) return null;
      return { kind: 'orders', icon: 'i-scroll', text: ready ? ready + ' מוכנות' : String(all), hot: ready > 0 };
    }

    return null;
  }
}
