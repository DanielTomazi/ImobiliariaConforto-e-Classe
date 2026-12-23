import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/**
 * Publica o avanço da rolagem dentro do elemento na variável CSS `--progress`
 * (0 quando o topo encosta na janela, 1 quando o final chega ao rodapé dela).
 */
@Directive({ selector: '[appScrollProgress]' })
export class ScrollProgress {
  readonly progress = output<number>({ alias: 'appScrollProgress' });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let frame = 0;
      const update = () => {
        frame = 0;
        const travel = host.offsetHeight - window.innerHeight;
        const raw = travel > 0 ? -host.getBoundingClientRect().top / travel : 0;
        const value = Math.min(1, Math.max(0, raw));
        host.style.setProperty('--progress', value.toFixed(4));
        this.progress.emit(value);
      };
      const schedule = () => (frame ||= requestAnimationFrame(update));

      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      update();

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
      });
    });
  }
}
