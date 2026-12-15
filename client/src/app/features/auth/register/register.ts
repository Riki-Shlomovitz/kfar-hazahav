import { Component } from '@angular/core';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';

@Component({
  imports: [],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register implements HasUnsavedChanges{
  hasUnsavedChanges(): boolean{
    return false;
  }
}
