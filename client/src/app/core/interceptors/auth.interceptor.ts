import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * עובר על כל בקשת HTTP לפני שהיא יוצאת:
 * 1. אם יש טוקן, מצרף אותו בכותרת Authorization.
 * 2. אם השרת מחזיר 401 (טוקן חסר או פג תוקף), מנתק ומעביר לדף הכניסה.
 *    חוץ מבקשות הכניסה וההרשמה עצמן, שם 401 פירושו "סיסמה שגויה".
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.token();
  const request = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/api/auth/')) {
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
