import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';
import { GameState } from '../models/game-state.model';

/** מה ש-GET /api/village מחזיר */
export interface VillageResponse {
  state: GameState;
  version: number;
}

/**
 * כל הקריאות לשרת במקום אחד.
 * כל פונקציה מחזירה Observable: הבקשה נשלחת רק כשמישהו עושה לה subscribe.
 * את הטוקן מצרף auth.interceptor, לא כאן.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  /** POST /api/auth/register: יצירת משתמשת וכפר חדש */
  register(body: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', body);
  }

  /** POST /api/auth/login: כניסה */
  login(body: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', body);
  }

  /** GET /api/village: הכפר של המשתמשת המחוברת */
  getVillage(): Observable<VillageResponse> {
    return this.http.get<VillageResponse>('/api/village');
  }

  /** PUT /api/village: שמירת הכפר. מחזיר את הגרסה החדשה */
  saveVillage(state: GameState, version: number): Observable<{ version: number }> {
    return this.http.put<{ version: number }>('/api/village', { state, version });
  }
}
