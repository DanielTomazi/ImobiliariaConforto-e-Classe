import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { PropertyService } from '../../../core/services/property.service';
import { UiService } from '../../../core/services/ui.service';
import { Icon } from '../../../shared/icon/icon';
import type { HouseScene } from './house-scene';
import { formatHour, HOUR_MAX, HOUR_MIN, skyAt } from './sky';

const START_HOUR = 16.75;

@Component({
  selector: 'app-hero',
  imports: [Icon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private readonly router = inject(Router);
  private readonly ui = inject(UiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly house = signal<HouseScene | null>(null);
  private intro = 0;

  protected readonly cities = inject(PropertyService).cities;
  protected readonly min = HOUR_MIN;
  protected readonly max = HOUR_MAX;
  protected readonly hour = signal(START_HOUR);
  protected readonly failed = signal(false);
  protected readonly ready = computed(() => !!this.house());
  protected readonly sky = computed(() => skyAt(this.hour()));
  protected readonly label = computed(() => formatHour(this.hour()));
  protected readonly fill = computed(
    () => ((this.hour() - HOUR_MIN) / (HOUR_MAX - HOUR_MIN)) * 100,
  );
  protected readonly stars = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 61.8) % 100,
    y: (i * 37.3) % 62,
    size: 1 + (i % 3) * 0.7,
  }));

  constructor() {
    effect(() => this.ui.heroTone.set(this.sky().night ? 'light' : 'dark'));
    effect(() => this.house()?.setHour(this.hour()));
    afterNextRender(() => void this.load());
    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.intro);
      this.house()?.dispose();
      this.ui.heroTone.set(null);
    });
  }

  protected setHour(value: string): void {
    cancelAnimationFrame(this.intro);
    this.hour.set(Number(value));
  }

  protected search(event: Event, cidade: string, quartos: string): void {
    event.preventDefault();
    void this.router.navigate(['/imoveis'], {
      queryParams: { cidade: cidade || null, quartos: quartos || null },
    });
  }

  private async load(): Promise<void> {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const { HouseScene } = await import('./house-scene');
      if (this.destroyRef.destroyed) return;
      this.house.set(new HouseScene(this.stage().nativeElement, reduced));
      if (!reduced) this.playIntro();
    } catch {
      // Sem WebGL, a foto de um imóvel ocupa o lugar da maquete.
      this.failed.set(true);
    }
  }

  /** O dia passa do amanhecer até o fim da tarde quando a página abre. */
  private playIntro(): void {
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 2600);
      const eased = 1 - Math.pow(1 - t, 3);
      this.hour.set(6.3 + (START_HOUR - 6.3) * eased);
      if (t < 1) this.intro = requestAnimationFrame(step);
    };
    this.intro = requestAnimationFrame(step);
  }
}
