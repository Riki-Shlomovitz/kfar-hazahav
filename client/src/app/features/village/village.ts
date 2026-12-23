import { ChangeDetectionStrategy, Component, OnInit, ViewChild, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { isPlaceId } from '../../core/models/place.model';
import { CameraService } from '../../core/services/camera.service';
import { GameStateService } from '../../core/services/game-state.service';
import { ToastService } from '../../core/services/toast.service';
import { getVillage } from './map/art/world';
import { IsoMap } from './map/iso-map/iso-map';
import { MapMarkers } from './map/markers/markers';
import { Hud } from './hud/hud';
import { Dock } from './dock/dock';
import { AgentChat } from './agent-chat/agent-chat';
/**
 * מסך הכפר (/village): רכיב האב שמחבר בין המפה, השלטים, כפתורי הזום והפאנל.
 *
 * הפאנל של מקום (/village/mill) הוא נתיב-בן, ומוצג ב-<router-outlet>.
 * כך המפה עצמה לא נבנית מחדש כשעוברים בין מקומות: רק הפאנל מתחלף,
 * והמצלמה טסה מהמקום הקודם לחדש.
 */
@Component({
  selector: 'app-village',
  imports: [IsoMap, MapMarkers, RouterOutlet , Hud , Dock, AgentChat],
  templateUrl: './village.html',
  styleUrl: './village.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Village implements OnInit {
  private readonly router = inject(Router);
  private readonly camera = inject(CameraService);
  private readonly toast = inject(ToastService);
  protected readonly gameState = inject(GameStateService);

  /** גישה לרכיב המפה מתוך הקוד (בשביל הטרקטור) */
  @ViewChild(IsoMap) private map!: IsoMap;

  /** טוענים את הכפר מהשרת כשנכנסים למסך */
  ngOnInit(): void {
    this.gameState.ensureStarted();
  }

  /** לחיצה על מקום במפה או על שלט */
  protected onTargetClick(id: string): void {
    // הטרקטור הוא לא מקום עם פאנל: הוא רק צופר ומציע ללכת לשדה
    if (id === 'tractor') {
      this.map.honk('tractor');
      this.toast.show('הטרקטור מחכה ליד השדות. בחרו שדה לעבודה', 'info', {
        label: 'לשדה התירס',
        run: () => this.router.navigate(['/village', 'field-corn'])
      });
      return;
    }
    if (!isPlaceId(id)) return;

    // לחיצה על המקום שכבר פתוח: הכתובת לא משתנה, אז טסים אליו שוב ידנית
    if (this.router.url === '/village/' + id) {
      this.camera.flyToTarget(getVillage().anchors[id], true);
      return;
    }
    this.router.navigate(['/village', id]);
  }

  /* ---------- כפתורי זום ---------- */

  protected zoomIn(): void {
    this.camera.zoomBy(1.4);
  }

  protected zoomOut(): void {
    this.camera.zoomBy(1 / 1.4);
  }

  /** "כל הכפר": סוגרים את הפאנל ומתרחקים */
  protected overview(): void {
    this.router.navigate(['/village']);
    this.camera.flyOverview();
  }
}
