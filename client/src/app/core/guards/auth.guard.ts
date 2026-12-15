import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * שומר על מסכי המשחק (הכפר, הסטטיסטיקה).
 * משתמשת מחוברת: נכנסת.
 * לא מחוברת: מועברת לדף הכניסה, עם הכתובת שניסתה להגיע אליה (returnUrl).
 */
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
