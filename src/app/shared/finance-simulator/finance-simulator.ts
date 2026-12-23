import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { PropertyService } from '../../core/services/property.service';
import { AmortizationSystem, simulateLoan } from '../../core/utils/finance';

@Component({
  selector: 'app-finance-simulator',
  imports: [CurrencyPipe],
  templateUrl: './finance-simulator.html',
  styleUrl: './finance-simulator.scss',
})
export class FinanceSimulator {
  protected readonly properties = inject(PropertyService).all;
  /** Preço fixo. Sem ele, o visitante escolhe um imóvel do catálogo. */
  readonly fixedPrice = input<number>();

  protected readonly price = linkedSignal(() => this.fixedPrice() ?? this.properties[0].price);
  protected readonly down = signal(30);
  protected readonly years = signal(25);
  protected readonly rate = signal(11);
  protected readonly system = signal<AmortizationSystem>('SAC');
  protected readonly systems: readonly AmortizationSystem[] = ['SAC', 'Price'];
  protected readonly hovered = signal<number | null>(null);

  protected readonly result = computed(() =>
    simulateLoan({
      price: this.price(),
      downPercent: this.down(),
      years: this.years(),
      annualRate: this.rate(),
      system: this.system(),
    }),
  );

  /** Maior valor anual do gráfico, arredondado para uma escala limpa. */
  protected readonly scale = computed(() => {
    const max = Math.max(...this.result().years.map((y) => y.principal + y.interest));
    const step = [10, 20, 25, 50, 100, 200, 250].find((s) => s * 1000 * 4 >= max) ?? 500;
    const top = Math.ceil(max / (step * 1000)) * step;
    return {
      top: top * 1000,
      ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step).reverse(),
    };
  });

  protected readonly tip = computed(() => {
    const index = this.hovered();
    return index === null ? undefined : this.result().years[index];
  });

  protected percent(value: number, min: number, max: number): string {
    return `${((value - min) / (max - min)) * 100}%`;
  }

  protected onKey(event: KeyboardEvent): void {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const last = this.result().years.length - 1;
    this.hovered.update((index) =>
      Math.min(last, Math.max(0, (index ?? (step > 0 ? -1 : last + 1)) + step)),
    );
  }
}
