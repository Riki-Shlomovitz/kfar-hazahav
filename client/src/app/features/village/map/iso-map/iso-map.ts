import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, Output,
  ViewChild, ViewEncapsulation, computed, effect, inject
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CROPS } from '../../../../core/data/game-config';
import { CropId, PlotStage } from '../../../../core/models/crop.model';
import { CameraService } from '../../../../core/services/camera.service';
import { FieldService } from '../../../../core/services/field.service';
import { GameActionsService } from '../../../../core/services/game-actions.service';
import { InteractionService } from '../../../../core/services/interaction.service';
import { Tool, plotFrom } from '../../../../core/models/tool.model';
import { P } from '../iso';
import { getVillage } from '../art/world';
import { AnimalKind, animalArt, cloud } from '../art/animals';
import { FieldPlot } from '../plot/plot';

/** חיה אחת שמסתובבת במכלאה */
interface Animal {
  el: SVGGElement;                              // האלמנט שלה ב-SVG
  layer: Element;                               // הקבוצה (המכלאה) שהיא בתוכה
  kind: AnimalKind;
  area: [number, number, number, number];       // גבולות המכלאה בשטח: x0, y0, x1, y1
  speed: number;                                // משבצות בשנייה
  size: number;
  x: number; y: number;                         // איפה היא עכשיו
  tx: number; ty: number;                       // לאן היא הולכת
  wait: number;                                 // כמה שניות לחכות לפני היעד הבא
  flip: 1 | -1;                                 // לאיזה צד היא מסתכלת
  phase: number;                                // כדי שלא כולן יקפצו באותו קצב
}

/** ענן אחד והצל שלו */
interface Cloud { el: SVGGElement; shadow: SVGGElement; x: number; y: number; size: number; speed: number; }

/** מצב הלחיצה: איפה העכבר נלחץ, ואיפה הייתה המצלמה באותו רגע */
interface PointerDown { x: number; y: number; camX: number; camY: number; moved: boolean; target: Element; }

const rand = (a: number, b: number) => a + Math.random() * (b - a);

const SVG_NS = 'http://www.w3.org/2000/svg';
/**
 * רכיב המפה: מצייר את הכפר ומטפל בגלגלת, בגרירה ובלחיצות.
 *
 * ביצועים: החיות והעננים זזים 60 פעמים בשנייה. אם כל תזוזה הייתה עוברת דרך אנגולר,
 * אנגולר היה בודק את כל המסך 60 פעמים בשנייה בלי צורך. לכן הלולאה ומאזיני העכבר
 * רצים "מחוץ לאנגולר" (runOutsideAngular), ומזיזים את החיות ישירות ב-DOM.
 * אנגולר מתעדכן רק כשמשהו שהוא מציג באמת משתנה: המצלמה (Signal) או שלב של חלקה.
 */
@Component({
  selector: 'app-iso-map',
  imports: [FieldPlot],
  templateUrl: './iso-map.html',
  styleUrl: './iso-map.scss',
  // הציורים נכנסים דרך innerHTML, ואנגולר לא מסמן אותם. לכן העיצוב לא מבודד (None),
  // וכל הכללים בקובץ ה-SCSS מתחילים ב-app-iso-map כדי שלא ישפיעו על שאר האתר.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IsoMap implements OnInit, AfterViewInit, OnDestroy {
  /** לחיצה על מקום במפה. שולחת את המזהה שלו (למשל 'mill' או 'field-corn') */
  @Output() readonly targetClick = new EventEmitter<string>();

  /* ---------- Services ---------- */
  protected readonly camera = inject(CameraService);
  private readonly field = inject(FieldService);
  private readonly interaction = inject(InteractionService);
  private readonly actions = inject(GameActionsService);
  private readonly zone = inject(NgZone);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sanitizer = inject(DomSanitizer);

  /* ---------- אלמנטים מהתבנית ---------- */
  @ViewChild('svg') private svgRef!: ElementRef<SVGSVGElement>;
  @ViewChild('clouds') private cloudsRef!: ElementRef<SVGGElement>;
  @ViewChild('truckEl') private truckRef!: ElementRef<SVGGElement>;
  @ViewChild('cloudShadows') private shadowsRef!: ElementRef<SVGGElement>;

  /* ---------- הכפר ---------- */
  protected readonly world = getVillage();
  protected readonly cropIds = Object.keys(CROPS) as CropId[];
  // הנוף הקבוע: מחרוזות SVG שבנינו בעצמנו, ולכן מסמנים אותן כבטוחות
  protected readonly defs = this.sanitizer.bypassSecurityTrustHtml(this.world.defs);
  protected readonly ground = this.sanitizer.bypassSecurityTrustHtml(this.world.ground);
  protected readonly objects = this.sanitizer.bypassSecurityTrustHtml(this.world.objects);
  protected readonly truck = this.sanitizer.bypassSecurityTrustHtml(this.world.truck);

  /** שלבי הגידול של כל החלקות (מ-FieldService) */
  private readonly stages = this.field.stages;

  /** העננים נראים רק מרחוק, ונעלמים בהדרגה כשמתקרבים */
  protected readonly cloudOpacity = computed(() => {
    const s = this.camera.scale(), over = this.camera.overviewScale();
    return Math.max(0, Math.min(1, (over * 2.1 - s) / (over * 1.1)));
  });

  /* ---------- מצב פנימי (לא מוצג בתבנית, ולכן לא Signals) ---------- */
  private animals: Animal[] = [];
  private clouds: Cloud[] = [];
  private rafId = 0;
  private lastTs = 0;
  private sortTimer = 0;
  private down: PointerDown | null = null;
  private hoveredId: string | null = null;
  /** הכלי שפועל בזמן צביעה ישירה על המפה, או null */
  private painting: Tool | null = null;
  /** שלב המשאית: idle (מחכה), out (נוסעת), away (נעלמה), back (חוזרת) */
  private truckPhase: 'idle' | 'out' | 'away' | 'back' = 'idle';
  private truckT0 = 0;
  /** מאפשר להסיר את כל מאזיני האירועים בבת אחת ב-ngOnDestroy */
  private readonly listeners = new AbortController();
  private readonly reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.camera.init(this.world.bounds);
    // בכל פעולה: אם זה משלוח שהצליח, המשאית יוצאת
    effect(() => {
      const last = this.actions.lastAction();
      if (last?.command.type === 'ship' && last.result.ok) this.truckGo();
    });
  }

  /* ---------- מחזור החיים ---------- */

  /** מפעיל את לולאת האנימציה, מחוץ לאנגולר */
  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.frame);
    });
  }

  /** ה-SVG כבר על המסך: מוסיפים חיות ועננים, ומחברים את העכבר */
  ngAfterViewInit(): void {
    this.spawnAnimals();
    this.spawnClouds();
    if (this.reduceMotion) this.svgRef.nativeElement.pauseAnimations();
    this.zone.runOutsideAngular(() => this.listen());
  }

  /** עוצר את הלולאה ומסיר את המאזינים, כדי שלא ימשיכו לרוץ אחרי שיצאנו מהמסך */
  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    this.listeners.abort();
    this.interaction.setHovered(null);
  }

  /* ---------- לתבנית ---------- */

  /** שלב הגידול של חלקה. לפני שהכפר נטען מהשרת אין חלקות, ואז היא פנויה */
  protected stageOf(crop: CropId, index: number): PlotStage {
    return this.stages()[crop][index] ?? 'empty';
  }

  /** הטרקטור קופץ קצת (נקרא מרכיב הכפר כשלוחצים עליו) */
  honk(id: string): void {
    this.host.nativeElement.querySelectorAll(`.tgt[data-target="${id}"]`).forEach(el => {
      el.classList.remove('honk');
      void (el as SVGGElement).getBBox(); // מכריח את הדפדפן "לשכוח" את האנימציה הקודמת
      el.classList.add('honk');
    });
  }

  /* ---------- לולאת האנימציה ---------- */

  /** פריים אחד: מקדם את המצלמה, את החיות ואת העננים, ומבקש את הפריים הבא */
  private readonly frame = (ts: number): void => {
    const dt = Math.min(.05, (ts - this.lastTs) / 1000); // שניות מאז הפריים הקודם
    this.lastTs = ts;
    this.camera.step(ts);
    if (!this.reduceMotion) {
      this.stepAnimals(dt, ts);
      this.stepClouds(dt);
      this.stepTruck(ts);
    }
    this.rafId = requestAnimationFrame(this.frame);
  };

  /* ---------- עכבר ---------- */

  private listen(): void {
    const svg = this.svgRef.nativeElement;
    const opts = { signal: this.listeners.signal };

    svg.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      // לחיצה על חלקה פנויה או בשלה בשדה הפתוח: מתחילים לזרוע או לקצור, ולא מזיזים את המפה
      const plot = plotFrom(e.target as Element);
      if (plot && plot.crop === this.interaction.openField()) {
        this.painting = this.interaction.toolFor(plot.crop, plot.index);
        if (this.painting) {
          try { svg.setPointerCapture(e.pointerId); } catch { /* לא נורא */ }
          this.paint(e);
          return;
        }
      }
      this.down = { x: e.clientX, y: e.clientY, camX: this.camera.x(), camY: this.camera.y(), moved: false, target: e.target as Element };
      try { svg.setPointerCapture(e.pointerId); } catch { /* לא נורא */ }
    }, opts);

    svg.addEventListener('pointermove', e => {
      if (this.painting) {
        this.paint(e);
        return;
      }
      const d = this.down;
      if (!d) {
        this.hover(e.target as Element);
        return;
      }
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      // תזוזה קטנה מ-6 פיקסלים נחשבת עדיין לחיצה, לא גרירה
      if (!d.moved && Math.hypot(dx, dy) > 6) {
        d.moved = true;
        svg.classList.add('panning');
      }
      if (d.moved) this.camera.moveTo(d.camX + dx, d.camY + dy);
    }, opts);

    svg.addEventListener('pointercancel', () => {
      this.painting = null;
      this.down = null;
    }, opts);

    svg.addEventListener('pointerup', () => {
      this.painting = null;
      const d = this.down;
      if (!d) return;
      this.down = null;
      svg.classList.remove('panning');
      if (!d.moved) this.click(d.target);
    }, opts);

    svg.addEventListener('pointerleave', () => {
      if (!this.down) this.hover(null);
    }, opts);

    // גלגלת: זום סביב העכבר. עם Ctrl (צביטה במשטח מגע) הזום מהיר יותר
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0017));
      this.camera.zoomAt(factor, e.clientX, e.clientY);
    }, { passive: false, signal: this.listeners.signal });

    window.addEventListener('resize', () => this.camera.resize(), opts);
  }

  /** זורע או קוצר את החלקה שמתחת לעכבר */
  private paint(e: PointerEvent): void {
    const tool = this.painting;
    const plot = plotFrom(document.elementFromPoint(e.clientX, e.clientY));
    if (!tool || !plot) return;
    this.zone.run(() => this.interaction.useTool(tool, plot.crop, plot.index));
  }

  /** לחיצה (בלי גרירה): מוצאים על איזה מקום לחצו ומודיעים לרכיב האב */
  private click(target: Element): void {
    // לחיצה על חלקה שגדלה בשדה הפתוח: מציגים כמה זמן נשאר
    const plot = plotFrom(target);
    if (plot && plot.crop === this.interaction.openField()) {
      this.zone.run(() => this.interaction.showTimeLeft(plot.crop, plot.index));
      return;
    }
    const id = target.closest('[data-target]')?.getAttribute('data-target');
    if (!id) return;
    // חוזרים לתוך אנגולר, כי מה שקורה עכשיו (ניווט, הודעה) צריך לעדכן את המסך
    this.zone.run(() => this.targetClick.emit(id));
  }

  /** הדגשת המקום שהעכבר מעליו */
  private hover(target: Element | null): void {
    const id = target?.closest('[data-target]')?.getAttribute('data-target') ?? null;
    if (id === this.hoveredId) return;
    const root = this.host.nativeElement;
    if (this.hoveredId) root.querySelectorAll(`.tgt[data-target="${this.hoveredId}"]`).forEach(el => el.classList.remove('hov'));
    if (id) root.querySelectorAll(`.tgt[data-target="${id}"]`).forEach(el => el.classList.add('hov'));
    this.hoveredId = id;
    this.interaction.setHovered(id);
  }

  /* ---------- חיות ---------- */

  private spawnAnimals(): void {
    this.spawn('#pen-goats', 'goat', [22.7, 14.1, 27.6, 16.4], 6, .38, .95);
    this.spawn('#pen-cows', 'cow', [23.4, 5.7, 29.8, 8.2], 4, .22, 1);
    this.spawn('#pen-chickens', 'chicken', [22.6, 20.9, 27, 23.4], 7, .55, 1.15);
    this.spawn('#pen-ducks', 'duck', [17, 14.2, 19.4, 16.2], 3, .25, 1.1);
    this.placeAnimals(0);
  }

  /** מוסיף n חיות מסוג kind למכלאה selector */
  private spawn(selector: string, kind: AnimalKind, area: Animal['area'], n: number, speed: number, size: number): void {
    const layer = this.host.nativeElement.querySelector(selector);
    if (!layer) return;
    for (let k = 0; k < n; k++) {
      const el = document.createElementNS(SVG_NS, 'g');
      el.setAttribute('class', 'animal');
      el.innerHTML = animalArt(kind, k);
      layer.appendChild(el);
      const x = rand(area[0], area[2]), y = rand(area[1], area[3]);
      this.animals.push({ el, layer, kind, area, speed, size, x, y, tx: x, ty: y, wait: rand(0, 3), flip: Math.random() < .5 ? -1 : 1, phase: Math.random() * 6 });
    }
  }

  /** כל חיה הולכת ליעד אקראי במכלאה, מחכה קצת, ובוחרת יעד חדש */
  private stepAnimals(dt: number, ts: number): void {
    for (const a of this.animals) {
      if (a.wait > 0) {
        a.wait -= dt;
        continue;
      }
      const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
      if (dist < .04) {
        a.wait = rand(1, 4.5);
        a.tx = rand(a.area[0], a.area[2]);
        a.ty = rand(a.area[1], a.area[3]);
      } else {
        const step = Math.min(dist, a.speed * dt);
        a.x += dx / dist * step;
        a.y += dy / dist * step;
        const screenDx = dx - dy; // הכיוון על המסך: ימינה או שמאלה
        if (Math.abs(screenDx) > .02) a.flip = screenDx > 0 ? 1 : -1;
      }
    }
    this.placeAnimals(ts);
    // פעם ב-0.4 שניות ממיינים מחדש: חיה קרובה יותר מצוירת מעל חיה רחוקה
    this.sortTimer += dt;
    if (this.sortTimer > .4) {
      this.sortTimer = 0;
      [...this.animals].sort((p, q) => (p.x + p.y) - (q.x + q.y)).forEach(a => a.layer.appendChild(a.el));
    }
  }

  /** מציב כל חיה במקום שלה על המסך. חיה שהולכת קופצת קצת, וברווז מתנדנד על המים */
  private placeAnimals(ts: number): void {
    for (const a of this.animals) {
      const [sx, sy] = P(a.x, a.y);
      const moving = a.wait <= 0 && (a.tx !== a.x || a.ty !== a.y);
      const bob = a.kind === 'duck'
        ? Math.sin(ts / 600 + a.phase) * 1.2
        : moving ? -Math.abs(Math.sin(ts / 110 + a.phase)) * 2.4 : 0;
      a.el.setAttribute('transform', `translate(${sx.toFixed(1)} ${(sy + bob).toFixed(1)}) scale(${a.flip * a.size} ${a.size})`);
    }
  }

  /* ---------- משאית ---------- */

  /** מתחילה נסיעה. אם היא כבר בדרך, לא עושה כלום */
  private truckGo(): void {
    if (this.truckPhase !== 'idle' || this.reduceMotion) return;
    this.truckPhase = 'out';
    this.truckT0 = performance.now();
  }

  /** פריים אחד של המשאית: מזיזה אותה לפי השלב והזמן שעבר */
  private stepTruck(ts: number): void {
    if (this.truckPhase === 'idle') return;
    const k = ts - this.truckT0;          // כמה מילישניות עברו בשלב הזה
    let d = 0;                            // כמה משבצות היא זזה
    let opacity = 1;
    if (this.truckPhase === 'out') {
      const p = Math.min(1, k / 3600);    // התקדמות 0 עד 1 בנסיעה של 3.6 שניות
      d = 17 * p * p;                     // p*p: מאיצה לאט בהתחלה
      opacity = d > 12 ? Math.max(0, 1 - (d - 12) / 4) : 1;   // נעלמת בסוף הדרך
      if (p >= 1) { this.truckPhase = 'away'; this.truckT0 = ts; }
    } else if (this.truckPhase === 'away') {
      opacity = 0;
      if (k > 1800) { this.truckPhase = 'back'; this.truckT0 = ts; }   // 1.8 שניות "אצל הלקוח"
    } else {
      const p = Math.min(1, k / 900);     // חוזרת תוך 0.9 שניות
      opacity = p;
      d = -1.2 * (1 - p);
      if (p >= 1) this.truckPhase = 'idle';
    }
    const el = this.truckRef.nativeElement;
    el.setAttribute('transform', `translate(${(d * 48).toFixed(1)} ${(d * 24).toFixed(1)})`);
    el.style.opacity = String(opacity);
  }

  /* ---------- עננים ---------- */

  private spawnClouds(): void {
    const b = this.world.bounds;
    const rows = [b.y0 + 60, b.y1 - 420, (b.y0 + b.y1) / 2];
    for (let k = 0; k < 3; k++) {
      const el = document.createElementNS(SVG_NS, 'g');
      el.innerHTML = cloud();
      el.setAttribute('opacity', '.9');
      this.cloudsRef.nativeElement.appendChild(el);
      const shadow = document.createElementNS(SVG_NS, 'g');
      shadow.innerHTML = cloud('#1E3A10');
      shadow.setAttribute('opacity', '.07');
      this.shadowsRef.nativeElement.appendChild(shadow);
      this.clouds.push({ el, shadow, x: b.x0 + (b.x1 - b.x0) * (k / 3 + rand(0, .15)), y: rows[k], size: rand(1.1, 1.6), speed: rand(10, 16) });
    }
    this.stepClouds(0);
  }

  /** העננים נעים לאט ימינה, וכשהם יוצאים מהכפר הם חוזרים מצד שמאל */
  private stepClouds(dt: number): void {
    const b = this.world.bounds;
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > b.x1 + 300) c.x = b.x0 - 300;
      c.el.setAttribute('transform', `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.size})`);
      c.shadow.setAttribute('transform', `translate(${(c.x + 120).toFixed(1)} ${(c.y + 320).toFixed(1)}) scale(${c.size} ${(c.size * .55).toFixed(2)})`);
    }
  }
}
