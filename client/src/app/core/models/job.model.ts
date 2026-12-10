export interface ProductionJob {
  recipeIndex: number;      // מספר המתכון מתוך הכמות האפשרית
  startedAt: number;  // שעת התחלה
  finishesAt: number;    // שעת סיום
  notified: boolean;  // האם המשתמש קיבל התראה על סיום העבודה
}