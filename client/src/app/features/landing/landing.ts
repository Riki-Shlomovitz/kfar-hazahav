import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface InfoItem {
  icon?: string;    // מזהה אייקון מה-sprite
  title: string;
  text: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.scss'
})
export class Landing {
  readonly auth = inject(AuthService);
  features: InfoItem[] = [
    { icon: 'i-corn', title: 'שדות', text: 'זורעים תירס, חיטה ובוטנים, וקוצרים כשהם בשלים' },
    { icon: 'i-milk', title: 'חיות', text: 'פרות, עיזים ותרנגולות נותנות חלב וביצים' },
    { icon: 'i-bread', title: 'מאפייה ומחלבה', text: 'הופכים חומרי גלם ללחם, עוגות וגבינות' },
    { icon: 'i-snack', title: 'הזמנות', text: 'לקוחות מזמינים מוצרים, ומשלמים במטבעות' },
  ];

  steps: InfoItem[] = [
    { title: 'זורעים', text: 'בוחרים גידול ושותלים בחלקות' },
    { title: 'מחכים', text: 'הגידולים גדלים לבד, גם כשאתם לא באתר' },
    { title: 'מעבדים', text: 'בטחנה, במאפייה ובמחלבה' },
    { title: 'מוכרים', text: 'שולחים הזמנות במשאית, ומרוויחים' },
  ];
  /** שם המשתמשת המחוברת, או טקסט ריק */
  userName(): string {
    return this.auth.user()?.name ?? '';
  }

  logout() {
    this.auth.logout();
  }
}