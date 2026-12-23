import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="wrap">
      <h1>Esta porta não abre</h1>
      <p class="lead">O endereço pode ter mudado ou o imóvel saiu do catálogo.</p>
      <a class="btn" routerLink="/imoveis">Ver todos os imóveis</a>
    </div>
  `,
  styles: `
    div {
      display: grid;
      align-content: center;
      justify-items: start;
      gap: 24px;
      min-height: 86vh;
      padding-top: var(--header-h);
    }
  `,
})
export class NotFound {}
