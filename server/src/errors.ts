import { Response } from 'express';

/**
 * שגיאה בפורמט אחיד, לפי האפיון:
 * { "error": { "code": "...", "message": "הסבר בעברית" } }
 */
export function sendError(res: Response, status: number, code: string, message: string): void {
  res.status(status).json({ error: { code, message } });
}
