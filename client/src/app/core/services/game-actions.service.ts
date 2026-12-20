import { Injectable, inject, signal } from '@angular/core';
import { FieldService } from './field.service';
import { ProductionService } from './production.service';
import { OrdersService } from './orders.service';
import { InventoryService } from './inventory.service';
import { GameStateService } from './game-state.service';
import { ToastService } from './toast.service';
import { ActionResult, GameCommand } from '../models/action.model';
import { CropId } from '../models/crop.model';
import { BuildingId } from '../models/building.model';
import { Inventory, ItemId } from '../models/item.model';
import { BUILDINGS, CROPS, GAME_RULES, ITEMS } from '../data/game-config';

/** מה שכל פונקציית פקודה מחזירה. את changes מחשבת run בעצמה */
type HandlerResult = Omit<ActionResult, 'changes'>;

/**
 * נקודת הכניסה האחת לכל הפעולות במשחק.
 * מקבל פקודה, מפעיל את ה-Service המתאים, ואחר כך:
 * ניסיון, סטטיסטיקה, הודעה ושמירה.
 * רכיבי המסך לא קוראים ל-Services של פעולות, רק ל-run.
 */
@Injectable({ providedIn: 'root' })
export class GameActionsService {
    /* ---------- תלויות ---------- */
    private readonly field = inject(FieldService);
    private readonly production = inject(ProductionService);
    private readonly orders = inject(OrdersService);
    private readonly inventory = inject(InventoryService);
    private readonly gameState = inject(GameStateService);
    private readonly toast = inject(ToastService);

    /* ---------- מצב ---------- */
    /** הפקודה האחרונה ותוצאתה */
    private readonly _lastAction = signal<{ command: GameCommand; result: ActionResult } | null>(null);
    readonly lastAction = this._lastAction.asReadonly();

    /* ---------- הפונקציה הראשית ---------- */

    /** נקודת הכניסה האחת. מקבלת פקודה, מפעילה את הפונקציה המתאימה לפי type, מחשבת מה השתנה במלאי, שומרת, מציגה הודעה, ומעדכנת את lastAction */
    run(command: GameCommand): ActionResult {
        const before = this.inventory.items();
        let handled: HandlerResult;
        switch (command.type) {
            case 'harvest':
                handled = this.harvest(command.crop, command.index);
                break;
            case 'sow':
                handled = this.sow(command.crop, command.index);
                break;
            case 'sowAll':
                handled = this.sowAll(command.crop);
                break;
            case 'harvestAll':
                handled = this.harvestAll(command.crop);
                break;
            case 'make':
                handled = this.make(command.building, command.recipe);
                break;
            case 'collect':
                handled = this.collect(command.building);
                break;
            case 'buy':
                handled = this.buy(command.item, command.qty);
                break;
            case 'sell':
                handled = this.sell(command.item, command.qty);
                break;
            case 'ship':
                handled = this.ship(command.orderId);
                break;
            case 'pauseOrders':
                handled = this.pauseOrders();
                break;
            case 'resumeOrders':
                handled = this.resumeOrders();
                break;
            default:
                handled = { ok: false, message: 'פקודה לא מוכרת' };
        }
        const result: ActionResult = { ...handled, changes: this.diff(before, this.inventory.items()) };

        // שמירה: רק אם משהו השתנה
        if (result.ok) {
            this.gameState.save();
        }

        // הודעות: כישלון תמיד, הצלחה חוץ מזריעה וקציר של חלקה בודדת
        if (!result.ok) {
            this.toast.show(result.message, 'error');
        } else if (command.type !== 'sow' && command.type !== 'harvest') {
            this.toast.show(result.message, 'success');
        }
        if (result.levelUp) {
            this.toast.show('עליתם לרמה ' + result.levelUp + '!', 'success');
        }

        this._lastAction.set({ command, result });
        return result;
    }

    /* ---------- פקודות: שדות ---------- */

    /** קוצרת חלקה אחת. אם היא לא בשלה, מחזירה כישלון. אחרת, נותנת נקודת ניסיון ומעדכנת את מונה הקציר */
    private harvest(crop: CropId, index: number): HandlerResult {
        const count = this.field.harvest(crop, index);
        if (count === 0) {
            return { ok: false, message: 'החלקה עוד לא בשלה' };
        }
        const levelUp = this.giveXp(GAME_RULES.xpPerHarvest);
        this.gameState.recordStat('harvested', count);
        return { ok: true, message: `קצרת ${count} ${CROPS[crop].shortName}`, levelUp };
    }

    /** זורעת בחלקה אחת. אם נכשלה, בודקת אם הסיבה היא שנגמרו הזרעים או שהחלקה תפוסה, ומחזירה את ההודעה המתאימה */
    private sow(crop: CropId, index: number): HandlerResult {
        if (!this.field.sow(crop, index)) {
            if (this.inventory.count(CROPS[crop].seed) === 0) {
                return { ok: false, message: 'נגמרו הזרעים' };
            } else {
                return { ok: false, message: 'החלקה כבר נזרעה' };
            }
        }
        this.gameState.recordStat('sown');
        return { ok: true, message: `נזרע ${CROPS[crop].shortName}` };
    }

    /** זורעת בכל החלקות הפנויות בשדה, ומחזירה בכמה חלקות זרעה. אם באף אחת, מסבירה למה */
    private sowAll(crop: CropId): HandlerResult {
        const count = this.field.sowAll(crop);
        if (count === 0) {
            if (this.inventory.count(CROPS[crop].seed) === 0) {
                return { ok: false, message: 'נגמרו הזרעים' };
            } else {
                return { ok: false, message: 'אין חלקות פנויות' };
            }
        }
        this.gameState.recordStat('sown', count);
        return { ok: true, message: `נזרעו ${count} חלקות ${CROPS[crop].shortName}` };
    }

    /** קוצרת את כל החלקות הבשלות בשדה, ונותנת נקודת ניסיון לכל חלקה שנקצרה */
    private harvestAll(crop: CropId): HandlerResult {
        const count = this.field.harvestAll(crop);
        if (count === 0) {
            return { ok: false, message: 'אין חלקות בשלות' };
        }
        const plots = count / CROPS[crop].yieldPerPlot;
        const levelUp = this.giveXp(plots * GAME_RULES.xpPerHarvest);
        this.gameState.recordStat('harvested', count);
        return { ok: true, message: `נקצרו ${count} ${CROPS[crop].shortName}`, levelUp };
    }

    /* ---------- פקודות: מבנים ---------- */

    /** מוסיפה עבודה לתור של מבנה. אם נכשלה, בודקת אם התור מלא או שחסרים חומרים */
    private make(building: BuildingId, recipe: number): HandlerResult {
        if (!this.production.make(building, recipe)) {
            if (this.production.jobs()[building].length >= GAME_RULES.maxJobsPerBuilding) {
                return { ok: false, message: 'התור מלא' };
            } else {
                return { ok: false, message: 'חסרים חומרים' };
            }
        }
        const output = BUILDINGS[building].recipes[recipe].output;
        return { ok: true, message: `${BUILDINGS[building].name}: ${ITEMS[output].name} בהכנה` };
    }

    /** אוספת את כל המוצרים המוכנים במבנה, ונותנת 3 נקודות ניסיון לכל עבודה */
    private collect(building: BuildingId): HandlerResult {
        const count = this.production.collect(building);
        if (count === 0) {
            return { ok: false, message: 'אין מה לאסוף' };
        }
        const levelUp = this.giveXp(count * GAME_RULES.xpPerCollect);
        this.gameState.recordStat('produced', count);
        return { ok: true, message: `${BUILDINGS[building].name}: נאספו ${count} מוצרים`, levelUp };
    }

    /* ---------- פקודות: מסחר ---------- */

    /** קונה פריט, אם יש לו מחיר קנייה ויש מספיק מטבעות */
    private buy(item: ItemId, qty: number): HandlerResult {
        const price = ITEMS[item].buy;
        if (price === undefined) {
            return { ok: false, message: 'אי אפשר לקנות את זה' };
        }
        const total = price * qty;
        if (!this.inventory.spendCoins(total)) {
            return { ok: false, message: 'אין מספיק מטבעות' };
        }
        this.inventory.add(item, qty);
        return { ok: true, message: `נקנו ${qty} ${ITEMS[item].name}` };
    }

    /** מוכרת פריט, אם יש לו מחיר מכירה ויש מספיק במחסן, ורושמת את ההכנסה בסטטיסטיקה */
    private sell(item: ItemId, qty: number): HandlerResult {
        const price = ITEMS[item].price;
        if (price === undefined) {
            return { ok: false, message: 'אי אפשר למכור את זה' };
        }
        if (!this.inventory.remove({ [item]: qty })) {
            return { ok: false, message: 'אין מספיק במחסן' };
        }
        const total = price * qty;
        this.inventory.addCoins(total);
        this.gameState.recordStat('sold', qty);
        this.gameState.addRevenue(total);
        return { ok: true, message: `נמכרו ${qty} ${ITEMS[item].name}. ${total}+ מטבעות` };
    }

    /** שולחת הזמנה, אם יש את כל הפריטים. נותנת את הניסיון של ההזמנה, ורושמת משלוח והכנסה */
    private ship(orderId: string): HandlerResult {
        const order = this.orders.ship(orderId);
        if (order === null) {
            return { ok: false, message: 'חסרים פריטים להזמנה' };
        }
        const levelUp = this.giveXp(order.xp);
        this.gameState.recordStat('delivered');
        this.gameState.addRevenue(order.coins);
        if (this.orders.orders().length === 0) {
            this.toast.show('כל ההזמנות הושלמו!', 'success');
        }
        return { ok: true, message: `המשאית יצאה אל ${order.customer}. ${order.coins}+ מטבעות`, levelUp };
    }
    /** משהה את קבלת ההזמנות החדשות */
    private pauseOrders(): HandlerResult {
        this.orders.pause();
        return { ok: true, message: 'קבלת ההזמנות הושהתה' };
    }

    /** מחדש את קבלת ההזמנות */
    private resumeOrders(): HandlerResult {
        this.orders.resume();
        return { ok: true, message: 'קבלת ההזמנות חודשה' };
    }
    /* ---------- עזר פנימי ---------- */

    /** מוסיפה ניסיון, ומחזירה את הרמה החדשה אם עלו רמה, או undefined אם לא */
    private giveXp(amount: number): number | undefined {
        const levelsGained = this.inventory.addXp(amount);
        if (levelsGained > 0) {
            return this.inventory.level();
        }
        return undefined;
    }

    /** משווה בין המלאי לפני הפעולה למלאי אחריה, ומחזירה רק את הפריטים שהכמות שלהם השתנתה, ובכמה */
    private diff(before: Inventory, after: Inventory): Inventory {
        const changes: Inventory = {};
        for (const [key, value] of Object.entries(after) as [ItemId, number][]) {
            const delta = value - (before[key] ?? 0);
            if (delta !== 0) {
                changes[key] = delta;
            }
        }
        return changes;
    }
}