import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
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
    <svg:g [innerHTML]="soil"></svg:g>
    <svg:g class="crop" [innerHTML]="plants"></svg:g>
  `,
  host: {
    class: 'plot',
    '[attr.data-plot]': 'crop + ":" + index',
    '[attr.data-st]': 'stage'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FieldPlot implements OnChanges {
  private readonly sanitizer = inject(DomSanitizer);

  /* ---------- Inputs ---------- */
  @Input({ required: true }) crop!: CropId;
  @Input({ required: true }) index!: number;
  @Input({ required: true }) x!: number;
  @Input({ required: true }) y!: number;
  @Input() stage: PlotStage = 'empty';

  /* ---------- ציור ---------- */
  /*
   * הציור הוא מחרוזת SVG שאנחנו בנינו בעצמנו, ולכן בטוח להציג אותה.
   * bypassSecurityTrustHtml אומר לאנגולר לא לנקות אותה (בלי זה אנגולר מוחק תגיות SVG).
   */
  soil: SafeHtml = '';
  plants: SafeHtml = '';

  /** רץ כשמשתנה Input. האדמה תלויה רק במיקום, והצמחים גם בשלב הגידול */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['x'] || changes['y']) {
      this.soil = this.sanitizer.bypassSecurityTrustHtml(soilArt(this.x, this.y));
    }
    this.plants = this.sanitizer.bypassSecurityTrustHtml(cropArt(this.crop, this.stage, this.x, this.y));
  }
}
