import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY, DISCLAIMER } from '../../core/data/company.data';
import { CITIES } from '../../core/data/properties.data';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Logo],
  template: `
    <footer class="on-dark">
      <div class="wrap cols">
        <div class="about">
          <app-logo />
          <p>
            Realizando sonhos há mais de 15 anos. Encontre o imóvel perfeito com quem entende do
            assunto.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <h3>Navegação</h3>
          <a routerLink="/imoveis">Imóveis</a>
          <a routerLink="/" fragment="simulador">Simulador</a>
          <a routerLink="/" fragment="sobre">Sobre nós</a>
          <a routerLink="/" fragment="contato">Contato</a>
        </nav>
        <nav aria-label="Cidades">
          <h3>Cidades</h3>
          @for (city of cities; track city.name) {
            <a routerLink="/imoveis" [queryParams]="{ cidade: city.name }">{{ city.name }}</a>
          }
        </nav>
        <address>
          <h3>Fale conosco</h3>
          <p>{{ company.phone }}</p>
          <p>{{ company.email }}</p>
          <p>{{ company.street }}<br />{{ company.city }}</p>
        </address>
      </div>
      <div class="wrap legal">
        <p>{{ disclaimer }}</p>
        <p>
          © {{ year }} Conforto e Classe. Desenvolvido por
          <a routerLink="/desenvolvedor">Daniel Tomazi</a>.
        </p>
      </div>
    </footer>
  `,
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly company = COMPANY;
  protected readonly disclaimer = DISCLAIMER;
  protected readonly cities = CITIES;
  protected readonly year = new Date().getFullYear();
}
