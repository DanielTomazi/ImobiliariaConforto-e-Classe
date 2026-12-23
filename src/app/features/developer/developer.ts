import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from '../../shared/icon/icon';

const EMAIL = 'daniel_tomazi_oliveira@hotmail.com';

@Component({
  selector: 'app-developer',
  imports: [Icon],
  templateUrl: './developer.html',
  styleUrl: './developer.scss',
})
export class Developer {
  private readonly toast = inject(ToastService);

  protected readonly skills = ['HTML5', 'CSS3', 'JavaScript', 'Java', 'Python', 'SQL'];
  protected readonly stack = ['Angular', 'TypeScript', 'SCSS', 'Three.js'];
  protected readonly links = [
    { name: 'GitHub', text: 'Projetos e códigos', url: 'https://github.com/DanielTomazi' },
    {
      name: 'LinkedIn',
      text: 'Perfil profissional',
      url: 'https://www.linkedin.com/in/daniel-tomazi/',
    },
    {
      name: 'Instagram',
      text: 'Conteúdo pessoal',
      url: 'https://www.instagram.com/danieltomaziii',
    },
  ];

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(EMAIL);
      this.toast.show('E-mail copiado');
    } catch {
      this.toast.show(EMAIL);
    }
  }
}
