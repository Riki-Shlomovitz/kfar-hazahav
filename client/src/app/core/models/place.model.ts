import { BuildingId } from './building.model';

/**
 * מקום בכפר שאפשר להיכנס אליו. זה החלק האחרון בכתובת: /village/<מקום>
 * 3 שדות, 7 מבנים, לוח ההזמנות והמחסן. בסך הכל 12 מקומות, ולכל אחד פאנל משלו.
 */
export type PlaceId =
  | 'field-corn' | 'field-wheat' | 'field-peanut'
  | BuildingId
  | 'orders' | 'warehouse';

/** כל המקומות ברשימה אחת. משמשת לבדוק שכתובת מהדפדפן היא מקום אמיתי */
export const PLACE_IDS: readonly PlaceId[] = [
  'field-corn', 'field-wheat', 'field-peanut',
  'mill', 'bakery', 'dairy', 'factory', 'barn', 'goats', 'coop',
  'orders', 'warehouse'
];

/** בודקת אם טקסט (למשל מהכתובת) הוא שם של מקום אמיתי */
export function isPlaceId(value: string | null): value is PlaceId {
  return value !== null && (PLACE_IDS as readonly string[]).includes(value);
}
