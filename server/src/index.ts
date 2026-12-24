import express, { NextFunction, Request, Response } from 'express';
import { config } from './config';
import { connectDb } from './db';
import { sendError } from './errors';
import { authRoutes } from './routes/auth.routes';
import { villageRoutes } from './routes/village.routes';
import { agentRoutes } from './routes/agent.routes';
const app = express();

// גוף הבקשה ב-JSON, עם הגבלת גודל (לפי האפיון)
app.use(express.json({ limit: '1mb' }));

// נקודות הקצה
app.use('/api/auth', authRoutes);
app.use('/api/village', villageRoutes);
app.use('/api/agent', agentRoutes);
// נתיב שלא קיים
app.use('/api', (_req, res) => sendError(res, 404, 'NOT_FOUND', 'נקודת קצה לא קיימת'));

// שגיאה לא צפויה: לא חושפים פרטים ללקוח
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError) {
    sendError(res, 400, 'BAD_JSON', 'גוף הבקשה אינו JSON תקין');
    return;
  }
  console.error(err);
  sendError(res, 500, 'SERVER_ERROR', 'שגיאה בשרת');
});

async function start(): Promise<void> {
  await connectDb();
  app.listen(config.port, () => {
  });
}

start().catch(err => {
  console.error('השרת לא עלה:', err.message);
  console.error('האם MongoDB רץ? בדקו את MONGO_URI בקובץ .env');
  process.exit(1);
});

export { app };
