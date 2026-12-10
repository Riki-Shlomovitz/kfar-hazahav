import { ItemId } from './item.model';

export type CropId = 'corn' | 'wheat' | 'peanut';

export interface CropMessages {
  ripe: string;     // טקסט שמופיע על החלקה כשהיבול מוכן לקציר
  growing: string;  // טקסט שמופיע על החלקה כשהיבול עדיין גדל
  ripeAdjective: string;  // תואר שמופיע על החלקה כשהיבול מוכן לקציר
  whereItGoes: string;     // לאן היבול הולך
}

export interface Crop {
  name: string;    // שם הגידול
  shortName: string;   // שם קצר
  item: ItemId;    // הפריט שמתקבל בקציר
  seed: ItemId;    // פריט הזרעים
  growSeconds: number;    // זמן גידול בשניות
  yieldPerPlot: number;   // יבול לכל חלקה
  x: number;       // מיקום על המפה (אריחים)
  y: number;       // מיקום על המפה (אריחים)
  width: number;       // רוחב בחלקות
  depth: number;       // עומק בחלקות
  messages: CropMessages;   // הודעות שמופיעות על החלקה
}

export type PlotStage = 'empty' | 'sprout' | 'growing' | 'ripe';