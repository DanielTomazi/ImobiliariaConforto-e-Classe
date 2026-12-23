import { Component } from '@angular/core';
import { ScrollProgress } from '../../../shared/directives/scroll-progress';

@Component({
  selector: 'app-about',
  imports: [ScrollProgress],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly stats = [
    { value: '500+', label: 'imóveis vendidos' },
    { value: '1000+', label: 'clientes satisfeitos' },
    { value: '15+', label: 'anos de experiência' },
    { value: '6', label: 'cidades atendidas' },
  ];

  protected readonly values = [
    {
      title: 'Confiança',
      text: 'Transparência em todas as negociações, do primeiro contato à entrega das chaves.',
    },
    {
      title: 'Excelência',
      text: 'Cada casa passa por uma seleção criteriosa antes de entrar no catálogo.',
    },
    {
      title: 'Relacionamento',
      text: 'Atendimento personalizado e humano, com quem conhece a cidade.',
    },
  ];
}
