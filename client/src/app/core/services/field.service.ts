import { Injectable, computed, inject, signal } from '@angular/core';
import { CropId, PlotStage } from '../models/crop.model';
import { Plot } from '../models/game-state.model';
import { CROPS, GAME_RULES } from '../data/game-config';
import { GameClockService } from './game-clock.service';
import { InventoryService } from './inventory.service';

/** כל החלקות של כל השדות: לכל שדה, רשימה של חלקות */
type Plots = Record<CropId, Plot[]>;

/** רשימת מזהי השדות: ['corn', 'wheat', 'peanut'] */
const CROP_IDS = Object.keys(CROPS) as CropId[];

/**
 * שדות: זריעה, קציר ושלב הגידול של כל חלקה.
 * לכל חלקה נשמרת רק שעת הזריעה (או null כשהיא פנויה).
 * שלב הגידול לא נשמר, אלא מחושב בכל רגע מהשעון ומשעת הזריעה.
 */
@Injectable({ providedIn: 'root' })
export class FieldService {
    /* ---------- Services שה-Service הזה צריך ---------- */
    private readonly clock = inject(GameClockService);
    private readonly inventory = inject(InventoryService);

    /* ---------- מצב ---------- */
    private readonly _plots = signal<Plots>({ corn: [], wheat: [], peanut: [] });
    readonly plots = this._plots.asReadonly();

    /* ---------- ערכים מחושבים ---------- */

    /** שלב הגידול של כל חלקה בכל שדה. מתעדכן לבד בכל תקתוק של השעון */
    readonly stages = computed(() => {
        const now = this.clock.now();
        const plots = this._plots();
        const result = {} as Record<CropId, PlotStage[]>;
        for (const crop of CROP_IDS) {
            result[crop] = plots[crop].map(sownAt => this.stageOf(crop, sownAt, now));
        }
        return result;
    });

    /** כמה חלקות בשלות יש בכל שדה. משמש לתג הזהב שמעל השדה במפה */
    readonly ripeCount = computed(() => {
        const stages = this.stages();
        const result = {} as Record<CropId, number>;
        for (const crop of CROP_IDS) {
            result[crop] = stages[crop].filter(stage => stage === 'ripe').length;
        }
        return result;
    });

    /* ---------- קריאה ---------- */

    /** כמה מילישניות נשארו עד שהחלקה תבשיל (0 אם היא פנויה או בשלה) */
    msLeft(crop: CropId, index: number): number {
        const sownAt = this._plots()[crop][index];
        if (sownAt === null) return 0;
        const ripeAt = sownAt + CROPS[crop].growSeconds * 1000;
        return Math.max(0, ripeAt - this.clock.now());
    }

    /* ---------- פעולות ---------- */

    /** זריעה בחלקה אחת. מצליחה רק בחלקה פנויה, ורק כשיש זרע במחסן */
    sow(crop: CropId, index: number): boolean {
        if (this._plots()[crop][index] !== null) return false;
        if (!this.inventory.remove({ [CROPS[crop].seed]: 1 })) return false;
        this.setPlot(crop, index, this.clock.now());
        return true;
    }

    /** קציר בחלקה אחת. מצליח רק בחלקה בשלה. מחזיר כמה יחידות נקצרו (0 אם לא הצליח) */
    harvest(crop: CropId, index: number): number {
        if (this.stages()[crop][index] !== 'ripe') return 0;
        const amount = CROPS[crop].yieldPerPlot;
        this.inventory.add(CROPS[crop].item, amount);
        this.setPlot(crop, index, null);
        return amount;
    }

    /* ---------- שמירה וטעינה ---------- */

    /** טוען את החלקות מהמצב השמור. GameStateService קורא לזה בטעינת הכפר */
    load(plots: Plots): void {
        const copy = {} as Plots;
        for (const crop of CROP_IDS) {
            copy[crop] = [...plots[crop]];
        }
        this._plots.set(copy);
    }

    /* ---------- עזר פנימי ---------- */

    /** מחשב את שלב הגידול של חלקה אחת, לפי כמה זמן עבר מהזריעה */
    private stageOf(crop: CropId, sownAt: Plot, now: number): PlotStage {
        if (sownAt === null) return 'empty';
        const progress = (now - sownAt) / (CROPS[crop].growSeconds * 1000);
        if (progress >= 1) return 'ripe';
        if (progress < GAME_RULES.sproutUntil) return 'sprout';
        return 'growing';
    }

    /** משנה חלקה אחת. יוצר עותקים חדשים, כדי שה-Signal יזהה את השינוי */
    private setPlot(crop: CropId, index: number, value: Plot): void {
        this._plots.update(all => {
            const field = [...all[crop]];
            field[index] = value;
            return { ...all, [crop]: field };
        });
    }


    sowAll(crop: CropId): number {
        let count = 0;
        for (let i = 0; i < this._plots()[crop].length && this.inventory.count(CROPS[crop].seed) > 0; i++) {
            if (this.sow(crop, i)) {
                count++;
            }
        }
        return count;
    }

    harvestAll(crop: CropId): number {
        let sum = 0;
        for (let i = 0; i < this._plots()[crop].length; i++) {
            sum += this.harvest(crop, i);
        }
        return sum;
    }
}
