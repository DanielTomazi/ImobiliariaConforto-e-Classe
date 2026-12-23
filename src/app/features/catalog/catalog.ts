import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, numberAttribute } from '@angular/core';
import { Params, Router } from '@angular/router';
import { AMENITIES, SORT_OPTIONS } from '../../core/data/properties.data';
import { SortKey } from '../../core/models/property.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { PropertyService } from '../../core/services/property.service';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from '../../shared/icon/icon';
import { PropertyCard } from '../../shared/property-card/property-card';

const toNumber = (value: unknown) => numberAttribute(value, 0);

/** Os filtros vivem na URL, então qualquer busca pode ser salva ou compartilhada. */
@Component({
  selector: 'app-catalog',
  imports: [CurrencyPipe, PropertyCard, Icon],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class Catalog {
  private readonly router = inject(Router);
  private readonly properties = inject(PropertyService);
  private readonly favorites = inject(FavoritesService);
  private readonly toast = inject(ToastService);

  readonly cidade = input<string>();
  readonly quartos = input(0, { transform: toNumber });
  readonly ate = input(0, { transform: toNumber });
  readonly lazer = input<string>();
  readonly ordem = input<string>();
  readonly favoritos = input<string>();

  /** No celular os filtros começam recolhidos, para a lista aparecer primeiro. */
  protected readonly filtersOpen = matchMedia('(min-width: 941px)').matches;
  protected readonly cities = this.properties.cities;
  protected readonly amenities = AMENITIES;
  protected readonly sorts = SORT_OPTIONS;
  protected readonly priceMin = this.properties.priceMin;
  protected readonly priceMax = this.properties.priceMax;

  protected readonly sort = computed<SortKey>(
    () => SORT_OPTIONS.find((option) => option.value === this.ordem())?.value ?? 'destaque',
  );
  protected readonly maxPrice = linkedSignal(() => this.ate() || this.priceMax);
  protected readonly selectedAmenities = computed(() =>
    (this.lazer() ?? '').split(',').filter(Boolean),
  );
  protected readonly priceFill = computed(
    () => `${((this.maxPrice() - this.priceMin) / (this.priceMax - this.priceMin)) * 100}%`,
  );
  protected readonly filtered = computed(
    () => !!(this.cidade() || this.quartos() || this.ate() || this.lazer() || this.favoritos()),
  );

  protected readonly results = computed(() =>
    this.properties.search({
      city: this.cidade() ?? '',
      bedrooms: this.quartos(),
      maxPrice: this.ate() || this.priceMax,
      amenities: this.selectedAmenities(),
      sort: this.sort(),
      only: this.favoritos() ? this.favorites.slugs() : undefined,
    }),
  );

  protected update(queryParams: Params): void {
    void this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected toggleAmenity(amenity: string): void {
    const current = this.selectedAmenities();
    const next = current.includes(amenity)
      ? current.filter((item) => item !== amenity)
      : [...current, amenity];
    this.update({ lazer: next.join(',') || null });
  }

  protected commitPrice(value: string): void {
    this.update({ ate: Number(value) < this.priceMax ? value : null });
  }

  protected clear(): void {
    void this.router.navigate([], { queryParams: {}, replaceUrl: true, scroll: 'manual' });
  }

  protected async share(): Promise<void> {
    try {
      await navigator.clipboard.writeText(location.href);
      this.toast.show('Link da busca copiado');
    } catch {
      this.toast.show('Não foi possível copiar. Use o endereço do navegador.');
    }
  }
}
