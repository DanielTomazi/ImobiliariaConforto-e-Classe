import { Service, signal } from '@angular/core';

@Service()
export class ToastService {
  private timer?: ReturnType<typeof setTimeout>;
  readonly message = signal('');

  show(message: string): void {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(''), 3500);
  }
}
