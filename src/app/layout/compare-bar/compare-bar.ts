import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Property } from '../../core/models/property.model';
import { COMPARE_LIMIT, CompareService } from '../../core/services/compare.service';
import { Icon } from '../../shared/icon/icon';

interface Row {
  readonly label: string;
  readonly kind: 'currency' | 'number';
  readonly unit: string;
  readonly best: 'min' | 'max';
  readonly value: (property: Property) => number;
}

@Component({
  selector: 'app-compare-bar',
  imports: [CurrencyPipe, DecimalPipe, RouterLink, Icon],
  templateUrl: './compare-bar.html',
  styleUrl: './compare-bar.scss',
})
export class CompareBar {
  protected readonly compare = inject(CompareService);
  protected readonly limit = COMPARE_LIMIT;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly rows: readonly Row[] = [
    { label: 'Preço', kind: 'currency', unit: '', best: 'min', value: (p) => p.price },
    {
      label: 'Preço por m²',
      kind: 'currency',
      unit: '',
      best: 'min',
      value: (p) => p.price / p.area,
    },
    { label: 'Área construída', kind: 'number', unit: ' m²', best: 'max', value: (p) => p.area },
    { label: 'Terreno', kind: 'number', unit: ' m²', best: 'max', value: (p) => p.land },
    { label: 'Quartos', kind: 'number', unit: '', best: 'max', value: (p) => p.bedrooms },
    { label: 'Banheiros', kind: 'number', unit: '', best: 'max', value: (p) => p.bathrooms },
    { label: 'Vagas', kind: 'number', unit: '', best: 'max', value: (p) => p.parking },
  ];

  protected isBest(row: Row, property: Property): boolean {
    const values = this.compare.items().map(row.value);
    const best = row.best === 'min' ? Math.min(...values) : Math.max(...values);
    return new Set(values).size > 1 && row.value(property) === best;
  }

  protected open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected remove(property: Property): void {
    this.compare.toggle(property);
    if (this.compare.items().length < 2) this.close();
  }
}
