import mongoose from 'mongoose';
import { config } from './config';

/** מתחבר ל-MongoDB. נקרא פעם אחת, בהפעלת השרת */
export async function connectDb(): Promise<void> {
  await mongoose.connect(config.mongoUri);
  console.log(`MongoDB מחובר: ${config.mongoUri}`);
}
