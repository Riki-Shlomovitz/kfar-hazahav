import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { config } from '../config';
import { sendError } from '../errors';

export const agentRoutes = Router();

// כל הנתיבים כאן רק למשתמשת מחוברת
agentRoutes.use(requireAuth);

/** מקבלת הודעה מהצ'אט, מעבירה ל-Python ומחזירה את התשובה */
agentRoutes.post('/chat', async (req, res) => {
  const { message, gameConfig } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim() || message.length > 500
    || typeof gameConfig !== 'object' || gameConfig === null) {
    sendError(res, 400, 'INVALID_INPUT', 'ההודעה ריקה או ארוכה מדי');
    return;
  }

  const userId = res.locals.userId as string;
  const token = (req.headers.authorization ?? '').split(' ')[1];

  try {
    const response = await fetch(config.agentUrl + '/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, gameConfig, userId, token }),
      signal: AbortSignal.timeout(90_000)
    });
    if (!response.ok) throw new Error('שרת הסוכן החזיר ' + response.status);
    res.json(await response.json());
  } catch (err) {
    console.error('שגיאה בפנייה לסוכן:', err);
    sendError(res, 502, 'AGENT_UNAVAILABLE', 'הסוכן לא זמין כרגע');
  }
});