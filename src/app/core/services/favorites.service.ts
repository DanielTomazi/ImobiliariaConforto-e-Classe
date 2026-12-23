import { computed, effect, inject, Service, signal } from '@angular/core';
import { Property } from '../models/property.model';
import { readList, writeList } from '../utils/storage';
import { ToastService } from './toast.service';

const KEY = 'cc-favoritos';

@Service()
export class FavoritesService {
  private readonly toast = inject(ToastService);
  private readonly list = signal<readonly string[]>(readList(KEY));

  readonly slugs = this.list.asReadonly();
  readonly count = computed(() => this.list().length);

  constructor() {
    effect(() => writeList(KEY, this.list()));
  }

  has(slug: string): boolean {
    return this.list().includes(slug);
  }

  toggle(property: Property): void {
    const saved = this.has(property.slug);
    this.list.update((list) =>
      saved ? list.filter((slug) => slug !== property.slug) : [...list, property.slug],
    );
    this.toast.show(`${property.name} ${saved ? 'saiu dos' : 'está nos'} seus favoritos`);
  }
}
