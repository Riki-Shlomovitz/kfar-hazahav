import { CropId } from './crop.model';

/** כלי העבודה: שק זרעים (זריעה) או מגל (קציר) */
export type Tool = 'sow' | 'harvest';

/** חלקה אחת: באיזה שדה, ומה המספר שלה */
export interface PlotRef { crop: CropId; index: number; }

/** שימוש בכלי על חלקה */
export interface ToolUse extends PlotRef { tool: Tool; }

/** מוצא אם האלמנט שייך לחלקה. לכל חלקה במפה יש data-plot="corn:3" */
export function plotFrom(element: Element | null): PlotRef | null {
  const value = element?.closest('[data-plot]')?.getAttribute('data-plot');
  if (!value) return null;
  const [crop, index] = value.split(':');
  return { crop: crop as CropId, index: Number(index) };
}
