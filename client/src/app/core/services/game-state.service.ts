import { Injectable, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, catchError, concatMap, debounceTime, EMPTY } from 'rxjs';
import { OrdersService } from './orders.service';
import { ProductionService } from './production.service';
import { FieldService } from './field.service';
import { InventoryService } from './inventory.service';
import { ToastService } from './toast.service';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { GameState, Stats } from '../models/game-state.model';

/** שמות המונים בסטטיסטיקה: כל השדות של Stats חוץ מ-revenueByDay */
type StatCounter = Exclude<keyof Stats, 'revenueByDay'>;

/**
 * מאחד את המצב של כל ה-Services ל-GameState אחד (snapshot),
 * ומחלק GameState בחזרה לכל ה-Services (load).
 * טוען את הכפר מהשרת (start) ושומר אליו (save).
 * מחזיק גם את הסטטיסטיקה, ואת שדות הטיימר של ההזמנות עד שלב 8.
 */
@Injectable({ providedIn: 'root' })
export class GameStateService {
    /* ---------- תלויות ---------- */
    private readonly orders = inject(OrdersService);
    private readonly products = inject(ProductionService);
    private readonly field = inject(FieldService);
    private readonly inventory = inject(InventoryService);
    private readonly toast = inject(ToastService);
    private readonly api = inject(ApiService);
    private readonly auth = inject(AuthService);

    /** כמה זמן לחכות אחרי הפעולה האחרונה לפני שמירה */
    private readonly SAVE_DELAY_MS = 2000;

    /* ---------- סטטיסטיקה ---------- */
    private readonly _stats = signal<Stats>({
        sown: 0, harvested: 0, produced: 0, sold: 0, delivered: 0, revenueByDay: {}
    });
    readonly stats = this._stats.asReadonly();

    /* ---------- טעינה ---------- */
    /** האם הכפר נטען מהשרת. עד אז המסך יכול להציג "טוען..." */
    private readonly _loaded = signal(false);
    readonly loaded = this._loaded.asReadonly();

    /** הגרסה שנטענה מהשרת. נשלחת בכל שמירה, כדי לזהות שמירה מגרסה ישנה */
    private version = 0;

    /** של איזו משתמשת הכפר שנטען. כך לא שומרים כפר של משתמשת אחת אצל אחרת */
    private loadedFor: string | null = null;

    /** האם יש שינויים שעוד לא נשמרו */
    private dirty = false;

    /* ---------- טיימר ההזמנות: נשמר כמו שהוא עד שלב 8 ---------- */
    private nextOrderAt: number | null = null;
    private ordersPaused = false;
    private pausedLeftMs = 0;

    /* ---------- שמירה: לכל היותר פעם ב-2 שניות ---------- */
    private readonly saveRequests = new Subject<void>();

    constructor() {
        this.saveRequests
            .pipe(
                debounceTime(this.SAVE_DELAY_MS),           // מחכים שיעברו 2 שניות בלי פעולה
                concatMap(() => this.sendSave())            // שמירה אחת בכל פעם, לפי הסדר
            )
            .subscribe();

        // רגע לפני סגירת הדף: שומרים מה שנשאר
        window.addEventListener('pagehide', () => this.saveOnClose());
    }

    /* ---------- שמירה וטעינה ---------- */

    /** בונה אובייקט GameState לפי המודל. כל שדה מגיע מה-Service שלו */
    snapshot(): GameState {
        return {
            coins: this.inventory.coins(),
            level: this.inventory.level(),
            xp: this.inventory.xp(),
            inventory: this.inventory.items(),
            plots: this.field.plots(),
            jobs: this.products.jobs(),
            orders: this.orders.orders(),
            nextOrderAt: this.nextOrderAt,
            ordersPaused: this.ordersPaused,
            pausedLeftMs: this.pausedLeftMs,
            stats: this._stats()
        };
    }

    /** מחלק את המצב השמור: כל Service מקבל את החלק שלו */
    load(state: GameState): void {
        this.inventory.load(state);
        this.field.load(state.plots);
        this.products.load(state.jobs);
        this.orders.load(state.orders);
        this._stats.set(structuredClone(state.stats));
        this.nextOrderAt = state.nextOrderAt;
        this.ordersPaused = state.ordersPaused;
        this.pausedLeftMs = state.pausedLeftMs;
    }

    /** מתחילה את המשחק: טוענת את הכפר של המשתמשת המחוברת מהשרת */
    start(): void {
        this._loaded.set(false);
        this.api.getVillage().subscribe({
            next: res => {
                this.load(res.state);
                this.version = res.version;
                this.loadedFor = this.auth.user()?.id ?? null;
                this.dirty = false;
                this._loaded.set(true);
            },
            error: () => this.toast.show('לא הצלחנו לטעון את הכפר', 'error')
        });
    }
    /** טוענת את הכפר רק אם עוד לא נטען, או שנטען למשתמשת אחרת (אחרי יציאה וכניסה) */
    ensureStarted(): void {
        const userId = this.auth.user()?.id ?? null;
        if (this._loaded() && this.loadedFor === userId) return;
        this.start();
    }

    /** מבקשת שמירה. השמירה עצמה קורית 2 שניות אחרי הפעולה האחרונה */
    save(): void {
        if (!this._loaded()) return;
        this.dirty = true;
        this.saveRequests.next();
    }

    /* ---------- סטטיסטיקה ---------- */

    /** מוסיף למונה לפי שם. למשל recordStat('harvested', 2) */
    recordStat(key: StatCounter, amount = 1): void {
        this._stats.update(stats => ({ ...stats, [key]: stats[key] + amount }));
    }

    /** מוסיף הכנסה ליום הנוכחי (מפתח בפורמט YYYY-MM-DD, לפי השעון המקומי) */
    addRevenue(coins: number): void {
        const day = new Date().toLocaleDateString('en-CA');
        this._stats.update(stats => ({
            ...stats,
            revenueByDay: { ...stats.revenueByDay, [day]: (stats.revenueByDay[day] ?? 0) + coins }
        }));
    }

    /* ---------- עזר פנימי ---------- */

    /** שולחת את הכפר לשרת. 409 (גרסה ישנה): טוענת מחדש את המצב העדכני */
    private sendSave() {
        // לא שומרים אם הכפר לא נטען, או אם בינתיים התחברה משתמשת אחרת
        if (!this._loaded() || !this.dirty || this.loadedFor !== (this.auth.user()?.id ?? null)) {
            return EMPTY;
        }
        this.dirty = false;
        return this.api.saveVillage(this.snapshot(), this.version).pipe(
            concatMap(res => {
                this.version = res.version;
                return EMPTY;
            }),
            catchError((err: HttpErrorResponse) => {
                if (err.status === 409) {
                    this.toast.show('הכפר עודכן ממקום אחר. טוענים את המצב העדכני', 'error');
                    this.start();
                } else if (err.status !== 401) {
                    this.dirty = true; // ננסה שוב בשמירה הבאה
                    this.toast.show('השמירה נכשלה. ננסה שוב', 'error');
                }
                return EMPTY;
            })
        );
    }

    /** שמירה אחרונה כשהדף נסגר. fetch עם keepalive ממשיך גם אחרי שהדף נסגר */
    private saveOnClose(): void {
        const token = this.auth.token();
        if (!this.dirty || !this._loaded() || !token) return;
        fetch('/api/village', {
            method: 'PUT',
            keepalive: true,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ state: this.snapshot(), version: this.version })
        });
    }
}
