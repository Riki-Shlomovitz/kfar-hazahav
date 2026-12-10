export type ItemId =
  | 'corn' | 'wheat' | 'peanut'
  | 'milk' | 'goatmilk' | 'eggs'
  | 'flour' | 'cornmeal' | 'feed'
  | 'bread' | 'cornbread' | 'cake'
  | 'yogurt' | 'cheese' | 'goatcheese'
  | 'popcorn' | 'snack'
  | 'seed_corn' | 'seed_wheat' | 'seed_peanut';

export interface Item {
  name: string;   // שם לתצוגה
  icon: string;   // מזהה אייקון, למשל 'i-corn'
  price?: number; // מחיר מכירה (אין לזרעים)
  buy?: number;   // מחיר קנייה
}

export type Inventory = Partial<Record<ItemId, number>>;