import { ItemId , Inventory} from './item.model';

export interface Order {
  id: string;                             // מזהה ייחודי להזמנה
  customer: string;                       // שם הלקוח
  items: Inventory; // פריטים וכמויות
  coins: number;                          // שכר במטבעות
  xp: number;                             // נקודות ניסיון
  fresh?: boolean;                        // הזמנה חדשה שטרם נצפתה
}