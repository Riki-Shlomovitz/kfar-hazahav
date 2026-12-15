import { Schema, model } from 'mongoose';

/**
 * קולקציית villages: כפר אחד לכל משתמשת.
 * state: מצב הכפר המלא (GameState) כמסמך JSON אחד.
 * version: גדל ב-1 בכל שמירה, כדי לזהות שמירה מגרסה ישנה (למשל משתי לשוניות).
 */
const villageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    state: { type: Schema.Types.Mixed, required: true },
    version: { type: Number, required: true, default: 1 }
  },
  { timestamps: { createdAt: false, updatedAt: 'updatedAt' }, minimize: false }
);

export const Village = model('Village', villageSchema);
