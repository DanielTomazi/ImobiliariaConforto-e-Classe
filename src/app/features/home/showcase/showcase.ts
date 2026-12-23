import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PropertyService } from '../../../core/services/property.service';
import { ScrollProgress } from '../../../shared/directives/scroll-progress';
import { Icon } from '../../../shared/icon/icon';
import { PropertyCard } from '../../../shared/property-card/property-card';

/**
 * Vitrine horizontal. No desktop a seção fica presa e a rolagem vertical move os
 * cards para o lado. Em telas menores vira um carrossel nativo, com o dedo.
 */
@Component({
  selector: 'app-showcase',
  imports: [RouterLink, ScrollProgress, PropertyCard, Icon],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
})
export class Showcase {
  protected readonly properties = inject(PropertyService).all;
  protected readonly travel = signal(0);
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const track = this.track().nativeElement;
      const observer = new ResizeObserver(() =>
        this.travel.set(Math.max(0, track.scrollWidth - document.documentElement.clientWidth)),
      );
      observer.observe(track);
      observer.observe(document.documentElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Leva a rolagem até o card que recebeu foco pelo teclado. */
  protected onFocus(event: FocusEvent, index: number): void {
    const target = event.target as HTMLElement;
    const section = this.section().nativeElement;
    if (
      !target.matches(':focus-visible') ||
      getComputedStyle(section).getPropertyValue('--pinned').trim() !== '1'
    )
      return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (this.travel() * index) / (this.properties.length - 1) });
  }
}
