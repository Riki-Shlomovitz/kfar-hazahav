/*
 * game-config.ts
 * נתוני המשחק הקבועים: פריטים, שדות, מבנים, מתכונים, לקוחות והזמנות אפשריות.
 * הקובץ מכיל נתונים בלבד. הלוגיקה (למשל "מי מייצר פריט") יושבת ב-Services.
 * מיקום: client/src/app/core/data/game-config.ts
 */

import { Item, ItemId } from '../models/item.model';
import { Crop, CropId } from '../models/crop.model';
import { Building, BuildingId } from '../models/building.model';

/* ---------- פריטים ---------- */
/* price = מחיר מכירה, buy = מחיר קנייה (רק לפריטים שאפשר לקנות) */
export const ITEMS: Record<ItemId, Item> = {
  corn:        { name: 'תירס',        icon: 'i-corn',        price: 4 },
  wheat:       { name: 'חיטה',        icon: 'i-wheat',       price: 3 },
  peanut:      { name: 'בוטנים',      icon: 'i-peanut',      price: 5 },
  milk:        { name: 'חלב',         icon: 'i-milk',        price: 6 },
  goatmilk:    { name: 'חלב עיזים',   icon: 'i-goatmilk',    price: 7 },
  eggs:        { name: 'ביצים',       icon: 'i-egg',         price: 4 },
  flour:       { name: 'קמח',         icon: 'i-flour',       price: 9 },
  cornmeal:    { name: 'קמח תירס',    icon: 'i-cornmeal',    price: 11 },
  feed:        { name: 'מזון לחיות',  icon: 'i-feed',        price: 2, buy: 3 },
  bread:       { name: 'לחם',         icon: 'i-bread',       price: 22 },
  cornbread:   { name: 'לחם תירס',    icon: 'i-cornbread',   price: 30 },
  cake:        { name: 'עוגה',        icon: 'i-cake',        price: 48 },
  yogurt:      { name: 'יוגורט',      icon: 'i-yogurt',      price: 16 },
  cheese:      { name: 'גבינה',       icon: 'i-cheese',      price: 26 },
  goatcheese:  { name: 'גבינת עיזים', icon: 'i-goatcheese',  price: 30 },
  popcorn:     { name: 'פופקורן',     icon: 'i-popcorn',     price: 14 },
  snack:       { name: 'חטיף בוטנים', icon: 'i-snack',       price: 38 },
  seed_corn:   { name: 'זרעי תירס',   icon: 'i-seed-corn',   buy: 2 },
  seed_wheat:  { name: 'זרעי חיטה',   icon: 'i-seed-wheat',  buy: 1 },
  seed_peanut: { name: 'זרעי בוטנים', icon: 'i-seed-peanut', buy: 3 }
};

/* ---------- שדות ---------- */
/* growSeconds = זמן גידול, yieldPerPlot = יבול לחלקה, x/y = מיקום על המפה, width/depth = רוחב ועומק בחלקות */
export const CROPS: Record<CropId, Crop> = {
  corn: {
    name: 'שדה התירס', shortName: 'תירס', item: 'corn', seed: 'seed_corn',
    growSeconds: 20, yieldPerPlot: 2, x: 3, y: 12, width: 5, depth: 4,
    messages: { ripe: 'התירס בשל!', growing: 'התירס עוד גדל', ripeAdjective: 'תירס בשל', whereItGoes: 'לאן התירס הולך?' }
  },
  wheat: {
    name: 'שדה החיטה', shortName: 'חיטה', item: 'wheat', seed: 'seed_wheat',
    growSeconds: 14, yieldPerPlot: 2, x: 3, y: 17, width: 5, depth: 4,
    messages: { ripe: 'החיטה בשלה!', growing: 'החיטה עוד גדלה', ripeAdjective: 'חיטה בשלה', whereItGoes: 'לאן החיטה הולכת?' }
  },
  peanut: {
    name: 'שדה הבוטנים', shortName: 'בוטנים', item: 'peanut', seed: 'seed_peanut',
    growSeconds: 24, yieldPerPlot: 2, x: 3, y: 22, width: 4, depth: 3,
    messages: { ripe: 'הבוטנים בשלים!', growing: 'הבוטנים עוד גדלים', ripeAdjective: 'בוטנים בשלים', whereItGoes: 'לאן הבוטנים הולכים?' }
  }
};

/* ---------- מבנים ומתכונים ---------- */
/* במתכון: output = מוצר, amount = כמות, inputs = חומרי גלם וכמויות, seconds = זמן ייצור */
export const BUILDINGS: Record<BuildingId, Building> = {
  mill: {
    name: 'הטחנה', icon: 'i-flour',
    description: 'טוחנים חיטה ותירס לקמח, ומכינים מזון לחיות.',
    recipes: [
      { output: 'flour',    amount: 1, inputs: { wheat: 2 },          seconds: 8 },
      { output: 'cornmeal', amount: 1, inputs: { corn: 2 },           seconds: 10 },
      { output: 'feed',     amount: 3, inputs: { corn: 1, wheat: 1 }, seconds: 8 }
    ]
  },
  bakery: {
    name: 'המאפייה', icon: 'i-bread',
    description: 'אופים לחם, לחם תירס ועוגות.',
    recipes: [
      { output: 'bread',     amount: 1, inputs: { flour: 2 },                   seconds: 12 },
      { output: 'cornbread', amount: 1, inputs: { cornmeal: 1, eggs: 1 },       seconds: 14 },
      { output: 'cake',      amount: 1, inputs: { flour: 1, eggs: 2, milk: 1 }, seconds: 20 }
    ]
  },
  dairy: {
    name: 'המחלבה', icon: 'i-cheese',
    description: 'מכינים יוגורט וגבינות מחלב טרי.',
    recipes: [
      { output: 'yogurt',     amount: 1, inputs: { milk: 2 },     seconds: 10 },
      { output: 'cheese',     amount: 1, inputs: { milk: 3 },     seconds: 16 },
      { output: 'goatcheese', amount: 1, inputs: { goatmilk: 2 }, seconds: 15 }
    ]
  },
  factory: {
    name: 'מפעל החטיפים', icon: 'i-snack',
    description: 'מייצרים חטיפים מקמח תירס ובוטנים.',
    recipes: [
      { output: 'snack',   amount: 1, inputs: { cornmeal: 1, peanut: 2 }, seconds: 14 },
      { output: 'popcorn', amount: 1, inputs: { corn: 2 },                seconds: 8 }
    ]
  },
  barn: {
    name: 'הרפת', icon: 'i-milk', isAnimal: true,
    description: 'מאכילים את הפרות ומקבלים חלב.',
    recipes: [
      { output: 'milk', amount: 2, inputs: { feed: 1 }, seconds: 14, label: 'האכלת הפרות' }
    ]
  },
  goats: {
    name: 'דיר העיזים', icon: 'i-goatmilk', isAnimal: true,
    description: 'חלב עיזים לגבינה מיוחדת.',
    recipes: [
      { output: 'goatmilk', amount: 2, inputs: { feed: 1 }, seconds: 12, label: 'האכלת העיזים' }
    ]
  },
  coop: {
    name: 'הלול', icon: 'i-egg', isAnimal: true,
    description: 'התרנגולות מטילות ביצים טריות.',
    recipes: [
      { output: 'eggs', amount: 2, inputs: { feed: 1 }, seconds: 10, label: 'האכלת התרנגולות' }
    ]
  }
};

/* ---------- לקוחות ---------- */
export const CUSTOMERS: readonly string[] = [
  'חנות הממתקים', 'בית הספר', 'המכולת', 'בית ההארחה',
  'מסעדת הכפר', 'גן הילדים', 'הקייטרינג', 'קיוסק התחנה'
];

/* ---------- הרכבי הזמנות אפשריים ---------- */
/* כל שורה היא הזמנה אפשרית: 1 או 2 סוגי מוצרים. הכמויות נקבעות ב-OrdersService */
export const ORDER_POOL: readonly ItemId[][] = [
  ['snack'], ['popcorn'], ['yogurt'], ['bread'], ['cheese'], ['cake'], ['cornbread'], ['goatcheese'],
  ['eggs', 'milk'], ['yogurt', 'bread'], ['popcorn', 'snack'], ['cheese', 'bread'],
  ['cornbread', 'yogurt'], ['corn', 'wheat']
];

/* ---------- חוקי המשחק ---------- */
/* כל המספרים של חוקי המשחק במקום אחד. משנים כאן, בלי לגעת בקוד */
export const GAME_RULES = {
  /* שדות */
  sproutUntil: 0.35,            // עד 35% מזמן הגידול החלקה מוצגת כנבט
  seedPacks: [5, 10],           // כפתורי קניית זרעים: 5+ ו-10+

  /* ייצור */
  maxJobsPerBuilding: 3,        // עד 3 עבודות בתור בכל מבנה

  /* ניסיון ורמות */
  xpPerHarvest: 1,              // נקודות ניסיון לקציר חלקה
  xpPerCollect: 3,              // נקודות ניסיון לאיסוף עבודת ייצור
  levelBaseXp: 40,              // מעבר רמה דורש: levelBaseXp + levelStepXp × רמה
  levelStepXp: 35,
  levelUpBonusCoins: 25,        // בונוס מטבעות בכל עליית רמה

  /* הזמנות */
  maxOrders: 4,                 // מקסימום הזמנות פתוחות בלוח
  orderDelayMinutes: [3, 5, 7], // הזמן עד ההזמנה הבאה נבחר באקראי מתוך הרשימה
  emptyBoardDelayMinutes: 1,    // כשהלוח ריק, ההזמנה הבאה מגיעה תוך דקה
  orderCoinsMultiplier: 1.35,   // שכר = שווי המוצרים × 1.35
  orderCoinsRoundTo: 5,         // השכר מעוגל לכפולה של 5
  orderXpShare: 1 / 3,          // ניסיון = שליש מהשכר
  orderMinXp: 5,                // ולפחות 5 נקודות
  expensiveItemPrice: 35,       // מוצר שמחירו 35 ומעלה מבוקש בכמות 1 עד 2
  expensiveMaxQty: 2,
  regularMaxQty: 3              // שאר המוצרים: כמות 1 עד 3
} as const;
