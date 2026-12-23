import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Property } from '../../core/models/property.model';
import { CompareService } from '../../core/services/compare.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-property-card',
  imports: [CurrencyPipe, RouterLink, Icon],
  templateUrl: './property-card.html',
  styleUrl: './property-card.scss',
})
export class PropertyCard {
  readonly property = input.required<Property>();
  readonly eager = input(false);
  protected readonly favorites = inject(FavoritesService);
  protected readonly compare = inject(CompareService);
}
