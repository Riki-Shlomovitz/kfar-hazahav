import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { sendError } from '../errors';
import { Village } from '../models/village.model';
import { newVillageState } from '../data/new-village';

export const villageRoutes = Router();

// כל הנתיבים כאן דורשים טוקן
villageRoutes.use(requireAuth);

/**
 * GET /api/village
 * מחזיר את הכפר של המשתמשת המחוברת: { state, version }.
 * אם עוד אין לה כפר, נוצר כפר במצב פתיחה.
 */
villageRoutes.get('/', async (_req, res) => {
  const userId = res.locals.userId as string;

  let village = await Village.findOne({ userId });
  if (!village) {
    village = await Village.create({ userId, state: newVillageState(), version: 1 });
  }

  res.json({ state: village.state, version: village.version });
});

/**
 * PUT /api/village
 * גוף: { state, version }  (version = הגרסה שהלקוח טען)
 * שומר את הכפר ומחזיר את הגרסה החדשה: { version }.
 * אם version לא תואם לגרסה בשרת (למשל שמירה משתי לשוניות): 409, בלי לשמור.
 */
villageRoutes.put('/', async (req, res) => {
  const userId = res.locals.userId as string;
  const { state, version } = req.body ?? {};

  if (typeof state !== 'object' || state === null || Array.isArray(state) || typeof version !== 'number') {
    sendError(res, 400, 'INVALID_INPUT', 'נתוני הכפר לא תקינים');
    return;
  }

  // שמירה רק אם הגרסה תואמת, בפעולה אחת (בלי מרווח בין הבדיקה לשמירה)
  const updated = await Village.findOneAndUpdate(
    { userId, version },
    { $set: { state }, $inc: { version: 1 } },
    { new: true }
  );

  if (!updated) {
    sendError(res, 409, 'VERSION_CONFLICT', 'הכפר עודכן ממקום אחר. טוענים את המצב העדכני');
    return;
  }

  res.json({ version: updated.version });
});
