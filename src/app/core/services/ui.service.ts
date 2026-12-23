import { Service, signal } from '@angular/core';

/** Estado visual compartilhado entre o layout e as páginas. */
@Service()
export class UiService {
  readonly paletteOpen = signal(false);
  /** Cor do texto do cabeçalho sobre a abertura da home. `null` usa o cabeçalho sólido. */
  readonly heroTone = signal<'light' | 'dark' | null>(null);
}
