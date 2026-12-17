import { CanDeactivateFn } from '@angular/router';

/**
 * קומפוננטה שרוצה את השומר הזה צריכה לממש את הממשק:
 * פונקציה שאומרת אם יש בה פרטים שלא נשמרו.
 */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/**
 * שומר ביציאה ממסך (למשל מטופס ההרשמה).
 * אין שינויים: יוצאים.
 * יש שינויים: שואלים את המשתמשת אם לצאת בכל זאת.
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  console.log('guard רץ, יש שינויים?', component.hasUnsavedChanges());   // ← השורה החדשה

  if (!component.hasUnsavedChanges()) {
    return true;
  }

  return confirm('הפרטים שהזנת יימחקו. לצאת בכל זאת?');
};
