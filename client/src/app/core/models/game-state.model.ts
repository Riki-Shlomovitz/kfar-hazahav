import { BuildingId } from './building.model';
import { CropId } from './crop.model';
import { ItemId , Inventory } from './item.model';
import { ProductionJob } from './job.model';
import { Order } from './order.model';

/**
 * מונים מצטברים לסטטיסטיקה ולהישגים.
 * המונים רק עולים, אף פעם לא יורדים.
 */
export type Plot = number | null; // null = חלקה פנויה, אחרת שעת הזריעה


export interface Stats {
  sown: number;   //כמה חלקות נזרעו בסך הכל
  harvested: number; //כמה יחידות נקטפו בסך הכל
  produced: number; // כמה פריטים נוצרו בסך הכל
  sold: number; // כמה פריטים נמכרו בסך הכל 
  delivered: number; // כמה פריטים נשלחו בסך הכל
  
  revenueByDay: Record<string, number>; // כמה מטבעות התקבלו ממכירות בכל יום (מפתח = תאריך YYYY-MM-DD)
}

/**
 * מצב הכפר המלא של שחקנית אחת.
 *
 * עקרונות:
 * - נשמר כמסמך JSON אחד בשרת (טבלת villages, עמודה state).
 * - כל הזמנים הם שעה מוחלטת במילישניות מ-1970 (כמו Date.now()), ולא "זמן שנותר".
 *   כך המצב נכון גם אחרי שהשחקנית יצאה מהאתר וחזרה.
 * - נשמרות רק עובדות. מה שאפשר לחשב (שלב חלקה, האם עבודה מוכנה) לא נשמר.
 * - רק GameActionsService משנה את האובייקט הזה. רכיבי המסך רק קוראים ממנו.
 */
export interface GameState {
  coins: number; // כמה מטבעות יש לשחקנית
  level: number; // הרמה הנוכחית
  xp: number; // כמה נקודות ניסיון יש לשחקנית
  inventory: Inventory; // כמה יחידות מכל פריט יש לשחקנית
  plots: Record<CropId, Plot[]>; // כמה חלקות יש לשחקנית מכל סוג גידול, ומה מצב כל חלקה (null = פנויה, אחרת שעת הזריעה)
  jobs: Record<BuildingId, ProductionJob[]>; // אילו עבודות ייצור מתבצעות בכל מבנה, ומה מצב כל עבודה (שעת התחלה ושעת סיום)
  orders: Order[]; //הזמנות הפתוחות
  nextOrderAt: number | null; // השעה שבה תגיע ההזמנה הבאה 
  ordersPaused: boolean; //האם קבלת ההזמנות מושהית
  pausedLeftMs: number; // כמה זמן נותר עד שהמשחק ימשיך (אם המשחק מושהה)
  stats: Stats;// סטטיסטיקה מצטברת
}