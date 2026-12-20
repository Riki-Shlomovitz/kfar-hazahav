import { Directive, ElementRef, inject, Input, OnChanges, SimpleChanges } from "@angular/core";

@Directive({selector: '[appReadyPulse]'})
export class ReadyPulse implements OnChanges{
    @Input() ready = false;
    private readonly element : HTMLElement = inject(ElementRef).nativeElement;

    ngOnChanges(): void {
        this.element.classList.toggle('ready-pulse', this.ready);
    }
}