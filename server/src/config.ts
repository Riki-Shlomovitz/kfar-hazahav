import 'dotenv/config';

/**
 * הגדרות השרת. נקראות מקובץ .env, ואם אין, נלקחים ערכי ברירת מחדל.
 */
export const config = {
  /** הפורט שהשרת מאזין לו */
  port: Number(process.env.PORT ?? 3000),

  /** כתובת החיבור ל-MongoDB. 127.0.0.1 ולא localhost, כי במחשבים מסוימים localhost לא מזוהה */
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/kfar-hazahav',

  /** המפתח הסודי לחתימת הטוקנים */
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',

  /** כמה זמן טוקן תקף (לפי האפיון: 7 ימים) */
  jwtExpiresIn: '7d',

  agentUrl: process.env.AGENT_URL ?? 'http://127.0.0.1:8000',
} as const;
