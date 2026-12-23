import { CurrencyPipe } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompareService } from '../../core/services/compare.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { PropertyService } from '../../core/services/property.service';
import { FinanceSimulator } from '../../shared/finance-simulator/finance-simulator';
import { Icon } from '../../shared/icon/icon';
import { PropertyCard } from '../../shared/property-card/property-card';
import { NotFound } from '../not-found/not-found';
import { VisitScheduler } from './visit-scheduler/visit-scheduler';

@Component({
  selector: 'app-property-page',
  imports: [
    CurrencyPipe,
    RouterLink,
    Icon,
    FinanceSimulator,
    PropertyCard,
    VisitScheduler,
    NotFound,
  ],
  templateUrl: './property-page.html',
  styleUrl: './property-page.scss',
})
export class PropertyPage {
  private readonly properties = inject(PropertyService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly compare = inject(CompareService);

  /** Parâmetro da rota. */
  readonly slug = input.required<string>();

  protected readonly property = computed(() => this.properties.bySlug(this.slug()));
  protected readonly similar = computed(() => {
    const property = this.property();
    return property ? this.properties.similarTo(property) : [];
  });
  /** Ponto da foto em foco. Volta ao início quando o imóvel muda. */
  protected readonly spot = linkedSignal<string, number | null>({
    source: this.slug,
    computation: () => null,
  });

  private readonly viewer = viewChild<ElementRef<HTMLDialogElement>>('viewer');

  protected toggleSpot(index: number): void {
    this.spot.update((current) => (current === index ? null : index));
  }

  protected openViewer(): void {
    this.viewer()?.nativeElement.showModal();
  }

  protected closeViewer(): void {
    this.viewer()?.nativeElement.close();
  }
}
