import { computed, inject, Service, signal } from '@angular/core';
import { Property } from '../models/property.model';
import { PropertyService } from './property.service';
import { ToastService } from './toast.service';

export const COMPARE_LIMIT = 3;

@Service()
export class CompareService {
  private readonly properties = inject(PropertyService);
  private readonly toast = inject(ToastService);
  private readonly slugs = signal<readonly string[]>([]);

  readonly items = computed(() =>
    this.slugs()
      .map((slug) => this.properties.bySlug(slug))
      .filter((property): property is Property => !!property),
  );

  has(slug: string): boolean {
    return this.slugs().includes(slug);
  }

  toggle(property: Property): void {
    if (this.has(property.slug)) {
      this.slugs.update((list) => list.filter((slug) => slug !== property.slug));
    } else if (this.slugs().length >= COMPARE_LIMIT) {
      this.toast.show(
        `Compare até ${COMPARE_LIMIT} imóveis por vez. Remova um para incluir outro.`,
      );
    } else {
      this.slugs.update((list) => [...list, property.slug]);
    }
  }

  clear(): void {
    this.slugs.set([]);
  }
}
