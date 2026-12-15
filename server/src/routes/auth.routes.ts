import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { sendError } from '../errors';
import { User } from '../models/user.model';
import { Village } from '../models/village.model';
import { newVillageState } from '../data/new-village';

export const authRoutes = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** יוצר טוקן חתום למשתמשת. sub = מזהה המשתמשת */
function createToken(userId: string): string {
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

/** המשתמשת כפי שהלקוח מקבל אותה: בלי הסיסמה */
function publicUser(user: { _id: unknown; name: string; email: string }) {
  return { id: String(user._id), name: user.name, email: user.email };
}

/**
 * POST /api/auth/register
 * גוף: { name, email, password }
 * יוצר משתמשת וכפר במצב פתיחה. מחזיר 201 עם token ו-user.
 */
authRoutes.post('/register', async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (name.length < 2 || !EMAIL_PATTERN.test(email) || password.length < 6) {
    sendError(res, 400, 'INVALID_INPUT', 'פרטים לא תקינים');
    return;
  }

  if (await User.exists({ email })) {
    sendError(res, 409, 'EMAIL_TAKEN', 'כתובת האימייל כבר רשומה');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  await Village.create({ userId: user._id, state: newVillageState(), version: 1 });

  res.status(201).json({ token: createToken(String(user._id)), user: publicUser(user) });
});

/**
 * POST /api/auth/login
 * גוף: { email, password }
 * מחזיר 200 עם token ו-user. פרטים שגויים: 401, בלי לציין מה שגוי.
 */
authRoutes.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    sendError(res, 400, 'INVALID_INPUT', 'פרטים לא תקינים');
    return;
  }

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    sendError(res, 401, 'WRONG_CREDENTIALS', 'האימייל או הסיסמה שגויים');
    return;
  }

  res.json({ token: createToken(String(user._id)), user: publicUser(user) });
});
