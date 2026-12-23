import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AgentResponse, AgentAction } from '../models/agent.model';
import { BUILDINGS, CROPS, GAME_RULES, ITEMS } from '../data/game-config';
import { Router } from '@angular/router';
import { GameActionsService } from './game-actions.service';
/** התקשורת עם הסוכן */
@Injectable({ providedIn: 'root' })
export class AgentService {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);
    private readonly gameActions = inject(GameActionsService);

    /** שולחת הודעה חופשית לשרת, ומחזירה את התשובה של הסוכן */
    sendMessage(message: string): Observable<AgentResponse> {
        const gameConfig = {
            items: ITEMS,
            crops: CROPS,
            buildings: BUILDINGS,
            maxJobsPerBuilding: GAME_RULES.maxJobsPerBuilding
        };
        return this.http.post<AgentResponse>('/api/agent/chat', { message, gameConfig });
    }

    /** מפנה כל פעולה שהסוכן ביקש למקום שמבצע אותה */
    runActions(actions: AgentAction[], approved = false): void {
        for (const action of actions) {
            if (action.type === 'navigate') {
                this.router.navigate(['/village', action.place]);
            } else if (action.type === 'make' && approved) {
                this.gameActions.run(action);
            }
        }
    }
}