import { Injectable, inject, signal } from '@angular/core';
import { CROPS } from '../data/game-config';
import { CropId } from '../models/crop.model';
import { Tool } from '../models/tool.model';
import { FieldService } from './field.service';
import { GameActionsService } from './game-actions.service';
import { ToastService } from './toast.service';

/**
 * מה העכבר עושה עכשיו על המפה, ואיזה שדה פתוח.
 * המפה והפאנל לא מכירים זה את זה, ולכן משתפים מידע דרך ה-Service הזה.
 */
@Injectable({ providedIn: 'root' })
export class InteractionService {
  private readonly field = inject(FieldService);
  private readonly actions = inject(GameActionsService);
  private readonly toast = inject(ToastService);

  /** המקום שהעכבר נמצא מעליו (למשל 'mill'), או null */
  private readonly _hovered = signal<string | null>(null);
  readonly hovered = this._hovered.asReadonly();

  /** השדה שהפאנל שלו פתוח, או null. רק בו אפשר לזרוע ולקצור */
  private readonly _openField = signal<CropId | null>(null);
  readonly openField = this._openField.asReadonly();

  setHovered(id: string | null): void {
    this._hovered.set(id);
  }

  setOpenField(crop: CropId | null): void {
    this._openField.set(crop);
  }

  /** איזה כלי מתאים לחלקה: פנויה = זריעה, בשלה = קציר, גדלה = אף אחד */
  toolFor(crop: CropId, index: number): Tool | null {
    const stage = this.field.stages()[crop][index];
    if (stage === 'empty') return 'sow';
    if (stage === 'ripe') return 'harvest';
    return null;
  }

  /** מפעיל כלי על חלקה, רק אם היא בשדה הפתוח והכלי מתאים לה */
  useTool(tool: Tool, crop: CropId, index: number): void {
    if (crop !== this.openField() || this.toolFor(crop, index) !== tool) return;
    this.actions.run({ type: tool, crop, index });
  }

  /** הודעה כמה זמן נשאר לחלקה שגדלה */
  showTimeLeft(crop: CropId, index: number): void {
    const seconds = Math.ceil(this.field.msLeft(crop, index) / 1000);
    if (seconds > 0) this.toast.show(`${CROPS[crop].messages.growing}: עוד ${seconds} שניות`, 'info');
  }
}
