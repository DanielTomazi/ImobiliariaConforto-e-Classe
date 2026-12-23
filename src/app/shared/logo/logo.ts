import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `
    <img src="favicon.svg" alt="" width="44" height="44" />
    <span>Conforto <i>&amp;</i> Classe</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font: 600 29px/1 var(--font-display);
      white-space: nowrap;
    }

    i {
      font-family: Georgia, serif;
      font-size: 0.8em;
    }
  `,
})
export class Logo {}
