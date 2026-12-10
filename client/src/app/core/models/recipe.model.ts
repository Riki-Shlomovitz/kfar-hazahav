import { ItemId , Inventory} from './item.model';

export interface Recipe {
  output: ItemId;          // הפריט שמיוצר
  amount: number;          // כמות הפלט
  inputs: Inventory;        // חומרי גלם וכמויות
  seconds: number;         // זמן ייצור בשניות
  label?: string;          // כותרת מותאמת (מבני חיות)
}