import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * שומר על מסכי הכניסה וההרשמה.
 * משתמשת מחוברת: מועברת לכפר (אין סיבה שתתחבר שוב).
 * לא מחוברת: נכנסת.
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return router.createUrlTree(['/village']);
  }

  return true;
};
