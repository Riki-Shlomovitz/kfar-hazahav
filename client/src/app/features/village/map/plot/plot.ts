import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CropId, PlotStage } from '../../../../core/models/crop.model';
import { cropArt, soilArt } from '../art/plants';

/**
 * חלקה אחת בשדה, בתוך ה-SVG של המפה.
 *
 * הבורר הוא g[app-plot]: הקומפוננטה "יושבת" על אלמנט <g> קיים בתוך ה-SVG,
 * כי בתוך SVG אי אפשר לשים תגית מומצאת כמו <app-plot>.
 * בגלל אותה סיבה, האלמנטים בתבנית כתובים עם svg: לפניהם.
 *
 * מקבלת מבחוץ (Input) את השדה, מספר החלקה, המיקום בשטח ושלב הגידול,
 * ומציירת את האדמה ואת הצמחים לפי השלב.
 */
@Component({
  selector: 'g[app-plot]',
  template: `
    <svg:g [innerHTML]="soil()"></svg:g>
    <svg:g class="crop" [innerHTML]="plants()"></svg:g>
  `,
  host: {
    class: 'plot',
    '[attr.data-plot]': 'crop() + ":" + index()',
    '[attr.data-st]': 'stage()'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FieldPlot {
  private readonly sanitizer = inject(DomSanitizer);

  /* ---------- Inputs ---------- */
  readonly crop = input.required<CropId>();
  readonly index = input.required<number>();
  readonly x = input.required<number>();
  readonly y = input.required<number>();
  readonly stage = input<PlotStage>('empty');

  /* ---------- ציור ---------- */
  /*
   * הציור הוא מחרוזת SVG שאנחנו בנינו בעצמנו, ולכן בטוח להציג אותה.
   * bypassSecurityTrustHtml אומר לאנגולר לא לנקות אותה (בלי זה אנגולר מוחק תגיות SVG).
   */

  /** האדמה תלויה רק במיקום, ולכן מחושבת פעם אחת */
  readonly soil = computed(() => this.sanitizer.bypassSecurityTrustHtml(soilArt(this.x(), this.y())));

  /** הצמחים מחושבים מחדש רק כששלב הגידול משתנה */
  readonly plants = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(cropArt(this.crop(), this.stage(), this.x(), this.y()))
  );
}
