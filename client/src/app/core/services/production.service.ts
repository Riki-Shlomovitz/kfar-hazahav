import { Injectable, computed, inject, signal } from '@angular/core';
import { BuildingId } from '../models/building.model';
import { ProductionJob } from '../models/job.model';
import { BUILDINGS, GAME_RULES } from '../data/game-config';
import { GameClockService } from './game-clock.service';
import { InventoryService } from './inventory.service';

type Jobs = Record<BuildingId, ProductionJob[]>;
const BUILDING_IDS = Object.keys(BUILDINGS) as BuildingId[];

@Injectable({ providedIn: 'root' })
export class ProductionService {
    private readonly clock = inject(GameClockService);
    private readonly inventory = inject(InventoryService);

    private readonly _jobs = signal<Jobs>({
        mill: [], bakery: [], dairy: [], factory: [], barn: [], goats: [], coop: []
    });
    readonly jobs = this._jobs.asReadonly();

    readonly readyJobs = computed(() => {
        const now = this.clock.now();
        const jobs = this._jobs();
        const result = {} as Record<BuildingId, number>;
        for (const b of BUILDING_IDS) {
            result[b] = jobs[b].filter(job => job.finishesAt <= now).length;
        }
        return result;
    });


    //מוסיף עבודה לתור במידה ויש חומרים ומקום פנוי
    make(building: BuildingId, recipeIndex: number): boolean {
        const buildingConfig = BUILDINGS[building];//הגדרות המבנה
        const recipe = buildingConfig.recipes[recipeIndex];//המתכון שנבחר
        const queue = this._jobs()[building];//תור העבודות במבנה
        if (queue.length >= GAME_RULES.maxJobsPerBuilding)//אם התור מלא, לא מוסיפים עבודה
            return false; //אין מקום בתור
        if (!this.inventory.remove(recipe.inputs))
            return false;//אם אין מספיק חומרים, לא מוסיפים עבודה 
        const now = this.clock.now();
        const lastJob = queue[queue.length - 1];
        const startedAt = lastJob ? Math.max(now, lastJob.finishesAt) : now;
        const finishesAt = startedAt + recipe.seconds * 1000;
        const newJob: ProductionJob = { recipeIndex, startedAt, finishesAt, notified: false };
        this._jobs.update(all => ({
            ...all,
            [building]: [...all[building], newJob]
        }));
        return true;
    }

    /**
     * TODO 3: אוסף את כל העבודות המוכנות במבנה.
     * מוסיף את המוצרים למחסן ומוציא את העבודות מהתור.
     * מחזיר כמה עבודות נאספו (כל עבודה שווה 3 נקודות ניסיון).
     */
    collect(building: BuildingId): number {
        const now = this.clock.now();
        const queue = this._jobs()[building];
        const readyJobs = queue.filter(job => job.finishesAt <= now);
        if (readyJobs.length === 0)
            return 0; // אין עבודות מוכנות לאסוף
        for (const job of readyJobs) {
            const recipe = BUILDINGS[building].recipes[job.recipeIndex];
            this.inventory.add(recipe.output, recipe.amount);
        }
        this._jobs.update(all => ({
            ...all,
            [building]: queue.filter(job => job.finishesAt > now)
        }));
        return readyJobs.length;
    }


    load(jobs: Jobs): void {
        const copy = {} as Jobs;
        for (const b of BUILDING_IDS) {
            copy[b] = [...jobs[b]];
        }
        this._jobs.set(copy);
    }
}
