import { Schema, model, InferSchemaType } from 'mongoose';

/**
 * קולקציית users: משתמשת אחת בכל מסמך.
 * הסיסמה עצמה לא נשמרת, רק ה-hash שלה (bcrypt).
 */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = model('User', userSchema);
