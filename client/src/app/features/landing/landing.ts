import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class Landing {
  readonly auth = inject(AuthService);

  /** זמני, לבדיקת ה-Guards. יימחק בשלב 4, כשיהיה טופס כניסה */
  
}