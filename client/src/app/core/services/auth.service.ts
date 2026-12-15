import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { ApiService } from './api.service';
import { AuthResponse, User } from '../models/user.model';

/** מה שנשמר בדפדפן: הטוקן והמשתמשת */
interface Session {
  token: string;
  user: User;
}

/**
 * המשתמשת המחוברת וההתחברות לשרת.
 * "זכור אותי" מסומן: החיבור נשמר ב-localStorage (נשאר גם אחרי סגירת הדפדפן).
 * לא מסומן: ב-sessionStorage (נמחק כשסוגרים את הלשונית).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly STORAGE_KEY = 'kfar-session';

  /* ---------- מצב: נטען מהדפדפן, כדי שרענון לא ינתק ---------- */
  private readonly _session = signal<Session | null>(this.readStoredSession());

  /** המשתמשת המחוברת, או null */
  readonly user = computed(() => this._session()?.user ?? null);

  /** האם יש משתמשת מחוברת */
  readonly isLoggedIn = computed(() => this._session() !== null);

  /** הטוקן הנוכחי, בשביל ה-interceptor */
  token(): string | null {
    return this._session()?.token ?? null;
  }

  /* ---------- פעולות ---------- */

  /** הרשמה. בהצלחה מחברת מיד (עם "זכור אותי") ומחזירה את המשתמשת */
  register(name: string, email: string, password: string): Observable<User> {
    return this.api.register({ name, email, password }).pipe(
      tap(res => this.saveSession(res, true)),
      map(res => res.user)
    );
  }

  /** כניסה. בהצלחה שומרת את החיבור ומחזירה את המשתמשת */
  login(email: string, password: string, remember: boolean): Observable<User> {
    return this.api.login({ email, password }).pipe(
      tap(res => this.saveSession(res, remember)),
      map(res => res.user)
    );
  }

  /** יציאה: מוחקת את החיבור מהדפדפן */
  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    sessionStorage.removeItem(this.STORAGE_KEY);
    this._session.set(null);
  }

  /* ---------- עזר פנימי ---------- */

  private saveSession(res: AuthResponse, remember: boolean): void {
    const session: Session = { token: res.token, user: res.user };
    const storage = remember ? localStorage : sessionStorage;
    this.logout(); // מנקה חיבור קודם משני המקומות
    storage.setItem(this.STORAGE_KEY, JSON.stringify(session));
    this._session.set(session);
  }

  private readStoredSession(): Session | null {
    const text = localStorage.getItem(this.STORAGE_KEY) ?? sessionStorage.getItem(this.STORAGE_KEY);
    if (!text) return null;
    try {
      return JSON.parse(text) as Session;
    } catch {
      return null;
    }
  }
}
