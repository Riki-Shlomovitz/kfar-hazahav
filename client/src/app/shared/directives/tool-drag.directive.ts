import { Directive, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core';
import { Tool, ToolUse, plotFrom } from '../../core/models/tool.model';

/**
 * הופך אלמנט לכלי שאפשר לגרור: אייקון עוקב אחרי העכבר,
 * ובכל חלקה חדשה שעוברים מעליה נשלח overPlot.
 */
@Directive({ selector: '[appToolDrag]' })
export class ToolDrag implements OnDestroy {
  @Input({ required: true }) appToolDrag!: Tool;
  @Input({ required: true }) toolIcon!: string;
  @Input() toolOff = false;
  @Output() overPlot = new EventEmitter<ToolUse>();

  private ghost: HTMLElement | null = null;
  private last = '';

  @HostListener('pointerdown', ['$event'])
  start(e: PointerEvent): void {
    if (this.toolOff || e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);

    this.ghost = document.createElement('div');
    this.ghost.innerHTML = `<svg width="48" height="48"><use href="assets/icons/sprite.svg#${this.toolIcon}"/></svg>`;
    // pointer-events: none, כדי שהאייקון לא יסתיר את החלקה שמתחתיו
    this.ghost.style.cssText = 'position:fixed;z-index:1000;pointer-events:none;transform:translate(-50%,-50%)';
    document.body.appendChild(this.ghost);
    this.move(e);
  }

  @HostListener('pointermove', ['$event'])
  move(e: PointerEvent): void {
    if (!this.ghost) return;
    this.ghost.style.left = e.clientX + 'px';
    this.ghost.style.top = e.clientY + 'px';

    const plot = plotFrom(document.elementFromPoint(e.clientX, e.clientY));
    const key = plot ? plot.crop + plot.index : '';
    if (plot && key !== this.last) this.overPlot.emit({ tool: this.appToolDrag, ...plot });
    this.last = key;
  }

  @HostListener('pointerup')
  @HostListener('pointercancel')
  end(): void {
    this.ghost?.remove();
    this.ghost = null;
    this.last = '';
  }

  ngOnDestroy(): void {
    this.end();
  }
}
