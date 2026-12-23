import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Params, Router } from '@angular/router';
import { PropertyService } from '../../core/services/property.service';
import { UiService } from '../../core/services/ui.service';
import { Icon, IconName } from '../../shared/icon/icon';

interface Command {
  readonly label: string;
  readonly hint: string;
  readonly icon: IconName;
  readonly path: string;
  readonly fragment?: string;
  readonly queryParams?: Params;
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

@Component({
  selector: 'app-command-palette',
  imports: [Icon],
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.scss',
  host: { '(document:keydown)': 'onShortcut($event)' },
})
export class CommandPalette {
  protected readonly ui = inject(UiService);
  private readonly router = inject(Router);
  private readonly properties = inject(PropertyService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly query = signal('');
  protected readonly active = signal(0);

  private readonly commands: readonly Command[] = [
    ...this.properties.all.map((p) => ({
      label: p.name,
      hint: `${p.city}, ${p.state}`,
      icon: 'arrow' as const,
      path: `/imoveis/${p.slug}`,
    })),
    ...this.properties.cities.map((c) => ({
      label: `Imóveis em ${c.name}`,
      hint: c.state,
      icon: 'pin' as const,
      path: '/imoveis',
      queryParams: { cidade: c.name },
    })),
    {
      label: 'Casas com piscina',
      hint: 'Filtro',
      icon: 'search',
      path: '/imoveis',
      queryParams: { lazer: 'Piscina' },
    },
    {
      label: 'Meus favoritos',
      hint: 'Lista',
      icon: 'heart',
      path: '/imoveis',
      queryParams: { favoritos: 1 },
    },
    {
      label: 'Simular financiamento',
      hint: 'Ferramenta',
      icon: 'arrow',
      path: '/',
      fragment: 'simulador',
    },
    {
      label: 'Falar com a imobiliária',
      hint: 'Contato',
      icon: 'arrow',
      path: '/',
      fragment: 'contato',
    },
    { label: 'Sobre o desenvolvedor', hint: 'Página', icon: 'arrow', path: '/desenvolvedor' },
  ];

  protected readonly results = computed(() => {
    const terms = normalize(this.query()).split(/\s+/).filter(Boolean);
    return this.commands.filter((command) => {
      const text = normalize(`${command.label} ${command.hint}`);
      return terms.every((term) => text.includes(term));
    });
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.ui.paletteOpen() && !dialog.open) {
        this.query.set('');
        this.active.set(0);
        dialog.showModal();
      } else if (!this.ui.paletteOpen() && dialog.open) {
        dialog.close();
      }
    });
  }

  protected onShortcut(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.ui.paletteOpen.update((open) => !open);
    }
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    const total = this.results().length;
    if (!total) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.update((index) => (index + step + total) % total);
      document.getElementById(`comando-${this.active()}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.run(this.results()[this.active()]);
    }
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.ui.paletteOpen.set(false);
  }

  protected run(command: Command): void {
    this.ui.paletteOpen.set(false);
    void this.router.navigate([command.path], {
      queryParams: command.queryParams,
      fragment: command.fragment,
    });
  }
}
