import { Inventory, ItemId } from './item.model';
import { CropId } from './crop.model';
import { BuildingId } from './building.model';

/**
 * פקודה: בקשה לבצע פעולה במשחק.
 * כל פקודה היא אובייקט עם type, ועוד השדות שהפעולה צריכה.
 * כל הפקודות עוברות דרך GameActionsService.run()
 */
export type GameCommand =
  | { type: 'sow'; crop: CropId; index: number }         // זריעה בחלקה אחת
  | { type: 'harvest'; crop: CropId; index: number }     // קציר בחלקה אחת
  | { type: 'sowAll'; crop: CropId }                     // זריעה בכל הפנויות
  | { type: 'harvestAll'; crop: CropId }                 // קציר הכל
  | { type: 'make'; building: BuildingId; recipe: number } // הוספת עבודה לתור (recipe = מספר המתכון)
  | { type: 'collect'; building: BuildingId }            // איסוף מוצרים מוכנים
  | { type: 'buy'; item: ItemId; qty: number }           // קניית זרעים או מזון
  | { type: 'sell'; item: ItemId; qty: number }          // מכירת עודפים
  | { type: 'ship'; orderId: string }
  | { type: 'pauseOrders' }                              // השהיית קבלת הזמנות
  | { type: 'resumeOrders' };                            // חידוש קבלת הזמנות                   // משלוח הזמנה

/** התוצאה של כל פקודה. תמיד באותו מבנה */
export interface ActionResult {
  ok: boolean;          // האם הפעולה הצליחה
  message: string;      // הודעה לשחקנית
  changes: Inventory;   // מה השתנה במלאי: חיובי נוסף, שלילי ירד
  levelUp?: number;     // לאיזו רמה עלו (רק אם עלו)
}