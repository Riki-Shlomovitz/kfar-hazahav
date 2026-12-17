import { Component, inject, signal } from '@angular/core';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { ReactiveFormsModule, Validators, FormGroup, FormControl } from "@angular/forms";
import { RouterLink, Router } from '@angular/router';
import { HttpErrorResponse } from "@angular/common/http";
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',

})

export class Register implements HasUnsavedChanges {
  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
  });
  artIcons = ['i-corn', 'i-wheat', 'i-egg', 'i-milk', 'i-bread', 'i-cheese'];
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal(false);
  serverError = signal<string | null>(null);

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  showPassword = signal(false);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.serverError.set(null);

    const { name, email, password } = this.form.getRawValue();

    this.auth.register(name, email, password).subscribe({
      next: () => {
        this.toast.show('החשבון נוצר. ברוכים הבאים לכפר!', 'success');
        this.form.markAsPristine()
        this.router.navigate(['/village'])
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false)
        this.serverError.set(err.error?.error?.message ?? 'שגיאה בשרת. נסו שוב מאוחר יותר.')
      }
    })
  }
}