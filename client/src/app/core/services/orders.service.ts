import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { GameClockService } from './game-clock.service';
import { ToastService } from './toast.service';
import { GameState } from '../models/game-state.model'; import { InventoryService } from './inventory.service';
import { NeedNode, Order, Producer } from '../models/order.model';
import { Inventory, ItemId } from '../models/item.model';
import { CROPS, BUILDINGS, GAME_RULES, CUSTOMERS, ORDER_POOL, ITEMS } from '../data/game-config'; import { Crop, CropId } from '../models/crop.model';
import { Building, BuildingId } from '../models/building.model';
import { Subject } from 'rxjs';
/**
 * לוח ההזמנות: אילו הזמנות פתוחות, אילו אפשר לשלוח, משלוח, ועץ הדרישות.
 * את הניסיון על משלוח נותן GameActionsService, לא כאן.
 */
@Injectable({ providedIn: 'root' })
export class OrdersService {
    /* ---------- קבועים ---------- */
    private readonly MAX_DEPTH = 3;   // העומק האחרון שעוד מפרקים ממנו (4 רמות: 0 עד 3)

    /* ---------- תלויות ---------- */
    private readonly inventory = inject(InventoryService);

    /* ---------- חלק 1: מצב ---------- */
    // Signal פרטי עם רשימת ההזמנות (מתחיל ריק)
    // גרסה ציבורית לקריאה בלבד
    private readonly _orders = signal<Order[]>([]);
    readonly orders = this._orders.asReadonly();
    /* ---------- מצב: טיימר ההזמנות ---------- */
    private readonly clock = inject(GameClockService);
    private readonly toast = inject(ToastService);

    /** משדר בכל פעם שהגיעו הזמנות חדשות. GameStateService מאזין ושומר */
    private readonly _arrived = new Subject<void>();
    readonly arrived = this._arrived.asObservable();

    /** השעה שבה תגיע ההזמנה הבאה (null = אין טיימר רץ) */
    private readonly _nextOrderAt = signal<number | null>(null);
    readonly nextOrderAt = this._nextOrderAt.asReadonly();

    /** האם קבלת ההזמנות מושהית */
    private readonly _paused = signal(false);
    readonly paused = this._paused.asReadonly();

    /** כמה זמן נשאר עד ההזמנה הבאה ברגע ההשהיה */
    private readonly _pausedLeftMs = signal(0);
    readonly pausedLeftMs = this._pausedLeftMs.asReadonly();
    /** טוען הזמנות וטיימר מהמצב השמור */
    load(state: Pick<GameState, 'orders' | 'nextOrderAt' | 'ordersPaused' | 'pausedLeftMs'>): void {
        this._orders.set([...state.orders]);
        this._nextOrderAt.set(state.nextOrderAt);
        this._paused.set(state.ordersPaused);
        this._pausedLeftMs.set(state.pausedLeftMs);
        this.catchUp();
    }
    /* ---------- חלק 2: מה אפשר לשלוח ---------- */
    /** מזהי ההזמנות שיש במחסן את כל הפריטים שלהן. filter ואחריו map */
    readonly shippable = computed<string[]>(() => {
        return this._orders().filter(order => this.inventory.has(order.items)).map(order => order.id)
    })

    /* ---------- חלק 3: משלוח ---------- */
    /**
     * שולח הזמנה: מוריד פריטים, מוסיף מטבעות ומוציא מהלוח.
     * מחזיר את ההזמנה שנשלחה, או null אם לא נמצאה או שחסרים פריטים.
     */
    ship(orderId: string): Order | null {
        const order = this._orders().find(o => o.id === orderId);
        if (!order)
            return null;
        if (!this.inventory.remove(order.items))
            return null;
        this.inventory.addCoins(order.coins);
        this._orders.update(orders => orders.filter(o => o.id !== orderId));
        return order;
    }

    /* ---------- חלק 4: עץ הדרישות ---------- */

    /** עץ לכל פריט בהזמנה. משמש את הכפתור "מה צריך?" */
    needsForOrder(order: Order): NeedNode[] {
        return this.entries(order.items).map(([item, qty]) => this.needs(item, qty));
    }

    /** עץ הדרישות של פריט אחד, ברקורסיה */
    needs(item: ItemId, qty: number, depth = 0): NeedNode {
        const have = this.inventory.count(item);
        const missing = Math.max(0, qty - have);
        const producer = this.producer(item);
        let runs = 0;
        let children: NeedNode[] = [];
        if (producer?.type === 'building' && missing > 0 && depth < this.MAX_DEPTH) {
            runs = Math.ceil(missing / producer.recipe.amount);
            children = this.entries(producer.recipe.inputs).map(
                ([input, perRun]) => this.needs(input, perRun * runs, depth + 1)
            );
        }
        return { item, need: qty, have, missing, producer, runs, children };
    }

    /** מי מייצר פריט: שדה, מבנה עם המתכון, או null */
    private producer(item: ItemId): Producer {
        for (const [id, crop] of this.cropEntries()) {
            if (crop.item === item) return { type: 'crop', id };
        }
        for (const [id, building] of this.buildingEntries()) {
            const recipe = building.recipes.find(r => r.output === item);
            if (recipe) return { type: 'building', id, recipe };
        }
        return null;
    }


    /* ---------- חלק 5: יצירת הזמנה חדשה ---------- */

    /** מספר שלם אקראי מ-min עד max, כולל הקצוות */
    private randomInt(min: number, max: number): number {
        return min + Math.floor(Math.random() * (max - min + 1));
    }

    /** כמה יחידות להזמין מפריט: יקר 1 עד 2, רגיל 1 עד 3 (לפי חוקי המשחק) */
    private quantityFor(item: ItemId): number {
        const expensive = (ITEMS[item].price ?? 0) >= GAME_RULES.expensiveItemPrice;
        return this.randomInt(1, expensive ? GAME_RULES.expensiveMaxQty : GAME_RULES.regularMaxQty);
    }
    /** בונה הזמנה אקראית: הרכב מוצרים, כמויות, שכר וניסיון */
    private makeOrder(): Order {
        // הרכב אקראי מתוך הרשימה (1 או 2 סוגי מוצרים)
        const combo = ORDER_POOL[this.randomInt(0, ORDER_POOL.length - 1)];

        // כמות לכל מוצר, ושווי כולל
        const items: Inventory = {};
        let value = 0;
        for (const item of combo) {
            const qty = this.quantityFor(item);
            items[item] = qty;
            value += (ITEMS[item].price ?? 0) * qty;
        }

        // שכר: שווי × 1.35, מעוגל לכפולה של 5
        const step = GAME_RULES.orderCoinsRoundTo;
        const coins = Math.round(value * GAME_RULES.orderCoinsMultiplier / step) * step;

        // ניסיון: שליש מהשכר, ולפחות 5
        const xp = Math.max(GAME_RULES.orderMinXp, Math.round(coins * GAME_RULES.orderXpShare));

        return {
            id: 'o' + Date.now().toString(36) + this.randomInt(0, 999),
            customer: CUSTOMERS[this.randomInt(0, CUSTOMERS.length - 1)],
            items,
            coins,
            xp,
            fresh: true
        };
    }
    /** מוסיפה הזמנה חדשה ללוח ומודיעה */
    private addOrder(): void {
        const order = this.makeOrder();
        this._orders.update(orders => [...orders, order]);
        this.toast.show('הזמנה חדשה מ' + order.customer, 'info');
        this._arrived.next();
    }


    /* ---------- חלק 6: הטיימר ---------- */

    /** קובעת את שעת ההזמנה הבאה: דקה אם הלוח ריק, אחרת 3, 5 או 7 דקות באקראי */
    private scheduleNext(now: number): void {
        const delays = GAME_RULES.orderDelayMinutes;
        const minutes = this._orders().length === 0
            ? GAME_RULES.emptyBoardDelayMinutes
            : delays[this.randomInt(0, delays.length - 1)];
        this._nextOrderAt.set(now + minutes * 60 * 1000);
    }
    /** רצה בכל תקתוק של השעון ומחליטה מה לעשות */
    private checkTimer(now: number): void {
        // 1. מושהה: לא עושים כלום
        if (this._paused()) return;

        // 2. הלוח מלא: אין טיימר
        if (this._orders().length >= GAME_RULES.maxOrders) {
            this._nextOrderAt.set(null);
            return;
        }

        // 3. יש מקום ואין טיימר: מפעילים
        const at = this._nextOrderAt();
        if (at === null) {
            this.scheduleNext(now);
            return;
        }

        // 4. הלוח ריק: לא מחכים יותר מדקה
        const emptyLimit = now + GAME_RULES.emptyBoardDelayMinutes * 60 * 1000;
        if (this._orders().length === 0 && at > emptyLimit) {
            this._nextOrderAt.set(emptyLimit);
            return;
        }

        // 5. הגיע הזמן: הזמנה חדשה, ואז קובעים את הבאה
        if (now >= at) {
            this.addOrder();
            this.scheduleNext(now);
        }
    }

    /** בטעינה: מוסיפה הזמנות שהיו אמורות להגיע בזמן שהשחקנית לא הייתה באתר */
    private catchUp(): void {
        if (this._paused()) return;               // בהשהיה לא מוסיפים

        const now = Date.now();
        let at = this._nextOrderAt();
        let added = 0;

        // כל עוד ההזמנה הבאה "כבר הייתה אמורה להגיע" ויש מקום בלוח
        while (at !== null && at <= now && this._orders().length < GAME_RULES.maxOrders) {
            this._orders.update(orders => [...orders, this.makeOrder()]);
            added++;
            this.scheduleNext(at);                // ההזמנה הבאה אחרי זו, מחושבת מהשעה שבה זו הגיעה
            at = this._nextOrderAt();
        }

        if (added > 0) {
            this._arrived.next();
            this.toast.show('הגיעו הזמנות חדשות בזמן ההיעדרות: ' + added, 'info');
        }
    }

    constructor() {
        effect(() => {
            const now = this.clock.now();
            untracked(() => this.checkTimer(now));
        });
    }
    /** כמה זמן נשאר עד ההזמנה הבאה (null אם אין טיימר רץ) */
    readonly timeLeftMs = computed<number | null>(() => {
        if (this._paused()) return this._pausedLeftMs();
        const at = this._nextOrderAt();
        return at === null ? null : Math.max(0, at - this.clock.now());
    });

    /** משהה: זוכר כמה זמן נשאר, ועוצר את הטיימר */
    pause(): void {
        if (this._paused()) return;
        const at = this._nextOrderAt();
        this._pausedLeftMs.set(at === null ? 0 : Math.max(0, at - this.clock.now()));
        this._nextOrderAt.set(null);
        this._paused.set(true);
    }

    /** מחדש: קובע טיימר חדש בדיוק עם הזמן שנשאר */
    resume(): void {
        if (!this._paused()) return;
        const left = this._pausedLeftMs();
        this._nextOrderAt.set(left > 0 ? this.clock.now() + left : null);
        this._pausedLeftMs.set(0);
        this._paused.set(false);
    }
    /* ---------- עזר פנימי ---------- */
    // בכל אחת: Object.entries עם as, כמו entries ב-InventoryService

    /** רשימה של [פריט, כמות] */
    private entries(inv: Inventory): [ItemId, number][] {
        return Object.entries(inv) as [ItemId, number][];
    }

    /** רשימה של [מזהה שדה, שדה] */
    private cropEntries(): [CropId, Crop][] {
        return Object.entries(CROPS) as [CropId, Crop][];
    }

    /** רשימה של [מזהה מבנה, מבנה] */
    private buildingEntries(): [BuildingId, Building][] {
        return Object.entries(BUILDINGS) as [BuildingId, Building][];
    }
}