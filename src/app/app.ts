import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommandPalette } from './layout/command-palette/command-palette';
import { CompareBar } from './layout/compare-bar/compare-bar';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';
import { Toaster } from './layout/toaster/toaster';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, CommandPalette, CompareBar, Toaster],
  template: `
    <app-header />
    <main id="conteudo" tabindex="-1"><router-outlet /></main>
    <app-footer />
    <app-compare-bar />
    <app-command-palette />
    <app-toaster />
  `,
  styles: `
    main {
      display: block;
      min-height: 80vh;
      outline: 0;
    }
  `,
})
export class App {}
