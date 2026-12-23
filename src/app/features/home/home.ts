import { Component } from '@angular/core';
import { FinanceSimulator } from '../../shared/finance-simulator/finance-simulator';
import { About } from './about/about';
import { CityMap } from './city-map/city-map';
import { Contact } from './contact/contact';
import { Hero } from './hero/hero';
import { Showcase } from './showcase/showcase';

@Component({
  selector: 'app-home',
  imports: [Hero, Showcase, CityMap, FinanceSimulator, About, Contact],
  template: `
    <app-hero />
    <app-showcase />
    <app-city-map id="cidades" />
    <section class="band wrap" id="simulador">
      <h2>Quanto fica por mês?</h2>
      <p class="lead">
        Ajuste entrada, prazo e juros. O gráfico mostra o que vai para a casa e o que vai para o
        banco.
      </p>
      <app-finance-simulator />
    </section>
    <app-about id="sobre" />
    <app-contact id="contato" />
  `,
  styles: `
    .lead {
      margin-block: 14px 40px;
    }
  `,
})
export class Home {}
