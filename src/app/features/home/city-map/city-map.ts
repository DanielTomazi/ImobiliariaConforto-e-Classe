import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BRAZIL_DOTS } from '../../../core/data/brazil-dots.data';
import { PropertyService } from '../../../core/services/property.service';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-city-map',
  imports: [CurrencyPipe, RouterLink, Icon],
  templateUrl: './city-map.html',
  styleUrl: './city-map.scss',
})
export class CityMap {
  private readonly properties = inject(PropertyService);
  protected readonly dots = BRAZIL_DOTS;
  protected readonly cities = this.properties.cities;
  protected readonly selected = signal(this.cities[2]);
  protected readonly property = computed(() =>
    this.properties.all.find((p) => p.city === this.selected().name),
  );
}
