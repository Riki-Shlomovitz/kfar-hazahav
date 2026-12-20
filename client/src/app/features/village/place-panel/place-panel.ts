import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { BUILDINGS, CROPS, ITEMS } from '../../../core/data/game-config';
import { BuildingId } from '../../../core/models/building.model';
import { CropId } from '../../../core/models/crop.model';
import { PlaceId, isPlaceId } from '../../../core/models/place.model';
import { CameraService } from '../../../core/services/camera.service';
import { getVillage } from '../map/art/world';
import { FieldPanel } from '../panels/field-panel/field-panel';
import { BuildingPanel } from '../panels/building-panel/building-panel';
import { OrderPanel } from '../panels/order-panel/order-panel';
import { StoragePanel } from '../panels/storage-panel/storage-panel';
/**
* הפאנל של מקום בכפר (/village/:place).
 *
 * קורא את שם המקום מהכתובת (פרמטר הנתיב), טס אליו במצלמה, ומציג את הכותרת.
 * גוף הפאנל עדיין זמני: בשלבים 6 עד 9 נשים כאן את הפאנלים האמיתיים
 * (שדה, מבנה, הזמנות ומחסן) לפי סוג המקום.
 */
@Component({
  imports:[FieldPanel , BuildingPanel , OrderPanel, StoragePanel],
  selector: 'app-place-panel',
  templateUrl: './place-panel.html',
  styleUrl: './place-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Esc סוגר את הפאנל
    '(document:keydown.escape)': 'close()'
  }
})
export class PlacePanel {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly camera = inject(CameraService);

  /** המקום מהכתובת. paramMap הוא Observable, ו-toSignal הופך אותו ל-Signal */
  protected readonly place = toSignal(
    this.route.paramMap.pipe(map(params => params.get('place'))),
    { initialValue: null }
  );

  /** הכותרת והאיקון של המקום. null אם הכתובת לא תקינה */
  protected readonly info = computed(() => {
    const id = this.place();
    if (!isPlaceId(id)) return null;
    return { id, title: getVillage().anchors[id].label, icon: this.iconOf(id) };
  });

  constructor() {
    // בכל פעם שהמקום בכתובת משתנה: טסים אליו, או חוזרים לכפר אם הכתובת לא תקינה
    effect(() => {
      const id = this.place();
      // untracked: מה שבפנים לא נחשב "תלות" של ה-effect.
      // בלי זה, ה-effect היה רץ שוב בכל תזוזה של המצלמה
      untracked(() => {
        if (!isPlaceId(id)) {
          this.router.navigate(['/village']);
          return;
        }
        this.camera.flyToTarget(getVillage().anchors[id], true);
      });
    });
  }

  /** סגירת הפאנל: חוזרים ל-/village, והמפה נשארת איפה שהיא */
  protected close(): void {
    this.router.navigate(['/village']);
  }

  protected iconHref(id: string): string {
    return 'assets/icons/sprite.svg#' + id;
  }

  private iconOf(id: PlaceId): string {
    if (id.startsWith('field-')) return ITEMS[CROPS[id.slice(6) as CropId].item].icon;
    if (id === 'orders') return 'i-scroll';
    if (id === 'warehouse') return 'i-box';
    return BUILDINGS[id as BuildingId].icon;
  }

  


  /** אם המקום הוא שדה: איזה גידול (corn / wheat / peanut). אחרת null */
protected readonly fieldCrop = computed(() => {
  const id = this.place();
  return id?.startsWith('field-') ? (id.slice(6) as CropId) : null;
});

protected readonly building = computed(() => {
  const id = this.place();
  return id && id in BUILDINGS ? (id as BuildingId) : null;
});

protected readonly isOrders = computed(() => this.place() === 'orders');

protected readonly isWarehouse = computed(() => this.place() === 'warehouse');
}
