import { Inventory, ItemId } from './item.model';
import { CropId } from './crop.model';
import { BuildingId } from './building.model';
import { Recipe } from './recipe.model';

export interface Order {
  id: string;        //מזהה ההזמנה
  customer: string;  //שם הלקוח
  items: Inventory;  //המוצרים המבוקשים
  coins: number;     //שכר במטבעות
  xp: number;        //נקודות נסיון
  fresh?: boolean;  //הזמנה חדשה שטרם נצפתה.
}

/* ---------- עץ הדרישות ---------- */

//מי מייצר פריט: שדה, מבנה, או אף אחד (למשל זרעים)
export type Producer =
  | { type: 'crop'; id: CropId }
  | { type: 'building'; id: BuildingId; recipe: Recipe }
  | null;

//צומת אחד בעץ הדרישות
export interface NeedNode {
  item: ItemId;          //איזה פריט
  need: number;          //כמה צריך
  have: number;          //כמה יש במחסן
  missing: number;       //כמה חסר (0 אם יש מספיק)
  producer: Producer;    //מי מייצר אותו
  runs: number;          //כמה פעמים להפעיל את המתכון. 0 אם זה לא מבנה או שלא חסר כלום
  children: NeedNode[];  //הצמתים של חומרי הגלם. רשימה ריקה בתנאי עצירה
}