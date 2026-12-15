import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { sendError } from '../errors';

/**
 * בודק את הטוקן בכותרת Authorization: Bearer <token>.
 * טוקן תקין: שם את מזהה המשתמשת ב-res.locals.userId וממשיך.
 * אין טוקן, או שהוא לא תקין או פג תוקף: מחזיר 401.
 * השרת מזהה את המשתמשת רק לפי הטוקן, ולא לפי מזהה שנשלח מהדפדפן.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    sendError(res, 401, 'NO_TOKEN', 'נדרשת התחברות');
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub: string };
    res.locals.userId = payload.sub;
    next();
  } catch {
    sendError(res, 401, 'BAD_TOKEN', 'ההתחברות פגה. נא להתחבר מחדש');
  }
}
