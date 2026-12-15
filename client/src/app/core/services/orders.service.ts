import { Injectable, computed, inject, signal } from '@angular/core';
import { InventoryService } from './inventory.service';
import { NeedNode, Order, Producer } from '../models/order.model';
import { Inventory, ItemId } from '../models/item.model';
import { CROPS, BUILDINGS } from '../data/game-config';
import { Crop, CropId } from '../models/crop.model';
import { Building, BuildingId } from '../models/building.model';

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


    /** טוען הזמנות מהמצב השמור. שם עותק של הרשימה */
    load(orders: Order[]): void {
        this._orders.set([...orders]);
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