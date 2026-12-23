import { Service } from '@angular/core';
import { CITIES, PROPERTIES } from '../data/properties.data';
import { Property, SortKey } from '../models/property.model';

export interface PropertyFilters {
  readonly city: string;
  readonly bedrooms: number;
  readonly maxPrice: number;
  readonly amenities: readonly string[];
  readonly sort: SortKey;
  readonly only?: readonly string[];
}

@Service()
export class PropertyService {
  readonly all = PROPERTIES;
  readonly cities = CITIES;
  readonly priceMin = Math.min(...PROPERTIES.map((p) => p.price));
  readonly priceMax = Math.max(...PROPERTIES.map((p) => p.price));

  bySlug(slug: string): Property | undefined {
    return this.all.find((property) => property.slug === slug);
  }

  search(filters: PropertyFilters): Property[] {
    const result = this.all.filter(
      (p) =>
        (!filters.city || p.city === filters.city) &&
        p.bedrooms >= filters.bedrooms &&
        p.price <= filters.maxPrice &&
        filters.amenities.every((amenity) => p.amenities.some((item) => item === amenity)) &&
        (!filters.only || filters.only.includes(p.slug)),
    );

    switch (filters.sort) {
      case 'menor-preco':
        return result.sort((a, b) => a.price - b.price);
      case 'maior-preco':
        return result.sort((a, b) => b.price - a.price);
      case 'area':
        return result.sort((a, b) => b.area - a.area);
      default:
        return result;
    }
  }

  /** Imóveis mais próximos em preço. */
  similarTo(property: Property, count = 3): Property[] {
    return this.all
      .filter((p) => p.slug !== property.slug)
      .sort((a, b) => Math.abs(a.price - property.price) - Math.abs(b.price - property.price))
      .slice(0, count);
  }
}
