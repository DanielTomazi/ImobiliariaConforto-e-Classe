import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FavoritesService } from '../../core/services/favorites.service';
import { UiService } from '../../core/services/ui.service';
import { Icon } from '../../shared/icon/icon';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon, Logo],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: { '(window:scroll)': 'scrolled.set(isScrolled())' },
})
export class Header {
  protected readonly ui = inject(UiService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly scrolled = signal(false);
  protected readonly tone = computed(() => (this.scrolled() ? null : this.ui.heroTone()));
  private readonly menu = viewChild.required<ElementRef<HTMLDialogElement>>('menu');

  protected readonly links = [
    { label: 'Imóveis', path: '/imoveis', fragment: undefined },
    { label: 'Onde estamos', path: '/', fragment: 'cidades' },
    { label: 'Simulador', path: '/', fragment: 'simulador' },
    { label: 'Sobre', path: '/', fragment: 'sobre' },
    { label: 'Contato', path: '/', fragment: 'contato' },
  ];

  protected isScrolled(): boolean {
    return window.scrollY > 40;
  }

  protected openMenu(): void {
    this.menu().nativeElement.showModal();
  }

  protected closeMenu(): void {
    this.menu().nativeElement.close();
  }
}
