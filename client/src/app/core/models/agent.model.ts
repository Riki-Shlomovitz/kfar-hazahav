/** הודעה אחת בצ'אט: מי כתב ומה */
export interface ChatMessage {
  from: 'user' | 'agent';
  text: string;
}

import { PlaceId } from './place.model';
import { BuildingId } from './building.model';

/** פעולה שהסוכן מבקש מהאתר לבצע */
export type AgentAction =
  | { type: 'navigate'; place: PlaceId }
  | { type: 'highlight'; place: PlaceId; recipe: number }
  | { type: 'make'; building: BuildingId; recipe: number };

/** מה שחוזר מהשרת: טקסט ורשימת פעולות */
export interface AgentResponse {
  text: string;
  actions: AgentAction[];
}