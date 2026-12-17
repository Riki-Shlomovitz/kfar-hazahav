import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { Toast, ToastKind } from '../../../core/models/toast.model';

@Component({
  imports: [NgClass],
  selector: 'app-toast-host',
  styleUrl: './toast-host.scss',
  templateUrl: './toast-host.html',
})

export class ToastHost {
  private readonly toastService = inject(ToastService);
  protected readonly toasts = this.toastService.toasts;
  private readonly icons: Record<ToastKind, string> = {
    success: 'i-check',
    error: 'i-info',
    info: 'i-bell'
  };

  protected iconHref(kind: ToastKind): string {
    return 'assets/icons/sprite.svg#' + this.icons[kind];
  }
  /** לחיצה על כפתור הפעולה (למשל "לשדה"): מפעילה את הפעולה ואז סוגרת את ההודעה */
  protected runAction(toast: Toast): void {
    toast.action?.run();
    this.toastService.dismiss(toast.id);
  }

  /** לחיצה על X: סוגרת את ההודעה */
  protected dismiss(id: number): void {
    this.toastService.dismiss(id);
  }


}
