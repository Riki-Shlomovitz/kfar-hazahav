import initialVillage from './initial-village.json';

/**
 * מצב פתיחה של כפר חדש, עם זמנים אמיתיים.
 * ב-initial-village.json הזמנים יחסיים (-30000 = לפני 30 שניות),
 * וכאן מוסיפים להם את השעה הנוכחית. אותה לוגיקה כמו newVillage() בלקוח.
 */
export function newVillageState(now = Date.now()) {
  // עותק עמוק, כדי לא לשנות את ה-JSON המקורי
  const state = structuredClone(initialVillage) as any;

  for (const crop of Object.keys(state.plots)) {
    state.plots[crop] = state.plots[crop].map((sownAt: number | null) =>
      sownAt === null ? null : sownAt + now
    );
  }

  for (const building of Object.keys(state.jobs)) {
    state.jobs[building] = state.jobs[building].map((job: any) => ({
      ...job,
      startedAt: job.startedAt + now,
      finishesAt: job.finishesAt + now
    }));
  }

  if (state.nextOrderAt !== null) {
    state.nextOrderAt += now;
  }

  return state;
}
