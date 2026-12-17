import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'compactNumber' })
export class CompactNumberPipe implements PipeTransform {
  transform(value: number): string {
    if (value < 1000) {
      return String(value);
    }
    if (value < 1_000_000) {
      return this.format(value / 1000) + 'K';
    }
    return this.format(value / 1_000_000) + 'M';
  }

  private format(num: number): string {
    return num.toFixed(1).replace(/\.0$/, '');
  }
}