import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgentResponse, ChatMessage } from '../../../core/models/agent.model';
import { AgentService } from '../../../core/services/agent.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
/** הצ'אט עם הסוכן: פאנל צד שאפשר להציג ולהסתיר */
@Component({
  imports: [FormsModule],
  selector: 'app-agent-chat',
  templateUrl: './agent-chat.html',
  styleUrl: './agent-chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgentChat {
  /** האם הצ'אט פתוח */
  protected readonly open = signal(false);

  /** פותחת את הצ'אט אם הוא סגור, וסוגרת אם הוא פתוח */
  protected toggle(): void {
    this.open.update(isOpen => !isOpen);
  }
  private readonly http = inject(HttpClient);

  private readonly agent = inject(AgentService);

  /**האם מחכים עכשיו לתשובה */
  protected readonly waiting = signal(false);

  /** מה שהשחקנית מקלידה עכשיו */
  protected readonly text = signal('');

  /** כל ההודעות בשיחה */
  protected readonly messages = signal<ChatMessage[]>([]);


  /** מוסיפה את ההודעה לשיחה, שולחת לסוכן ומציגה את התשובה */
  protected send(): void {
    const text = this.text().trim();
    if (!text || this.waiting()) return;

    this.addMessage({ from: 'user', text });
    this.text.set('');
    this.waiting.set(true);

    this.agent.sendMessage(text).subscribe({
      next: answer => {
        this.addMessage({ from: 'agent', text: answer.text });
        this.agent.runActions(answer.actions);
        this.waiting.set(false);
      },
      error: () => {
        this.addMessage({ from: 'agent', text: 'העוזר לא זמין כרגע. נסי שוב בעוד רגע.' });
        this.waiting.set(false);
      }
    });
  }

  /** מוסיפה הודעה אחת לסוף השיחה */
  private addMessage(message: ChatMessage): void {
    this.messages.update(list => [...list, message]);
  }
  /** שולחת לשרת אם השחקנית אישרה או ביטלה את ההצעה */
  sendApproval(threadId: string, approved: boolean): Observable<AgentResponse> {
    return this.http.post<AgentResponse>('/api/agent/approve', { threadId, approved });
  }

}