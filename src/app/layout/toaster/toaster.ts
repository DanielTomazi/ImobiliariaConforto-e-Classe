import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toaster',
  template: `
    <div role="status" aria-live="polite">
      @if (toast.message(); as message) {
        <p animate.enter="entering" animate.leave="leaving">{{ message }}</p>
      }
    </div>
  `,
  styles: `
    div {
      position: fixed;
      inset: calc(var(--header-h) + 14px) 16px auto;
      z-index: 40;
      display: grid;
      justify-items: center;
      pointer-events: none;
    }

    p {
      padding: 13px 20px;
      border-radius: var(--radius);
      background: var(--ink);
      color: var(--white);
      font-weight: 550;
      box-shadow: var(--shadow);
    }

    .entering {
      animation: drop 0.35s var(--ease);
    }

    .leaving {
      animation: drop 0.2s reverse forwards;
    }

    @keyframes drop {
      from {
        opacity: 0;
        translate: 0 -16px;
      }
    }
  `,
})
export class Toaster {
  protected readonly toast = inject(ToastService);
}
