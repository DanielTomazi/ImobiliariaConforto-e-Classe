import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { COMPANY } from '../../../core/data/company.data';
import { Icon } from '../../../shared/icon/icon';

const INTERESTS = ['Comprar', 'Vender', 'Alugar', 'Investir'] as const;

/** Formata a digitação como (11) 99999-9999. */
function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length < 3) return digits;
  const cut = digits.length > 10 ? 7 : 6;
  const tail = digits.length > cut ? `-${digits.slice(cut)}` : '';
  return `(${digits.slice(0, 2)}) ${digits.slice(2, cut)}${tail}`;
}

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly company = COMPANY;
  protected readonly interests = INTERESTS;
  protected readonly sentTo = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\(\d{2}\) \d{4,5}-\d{4}$/)]],
    interest: ['Comprar'],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected invalid(name: 'name' | 'email' | 'phone' | 'message'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected onPhone(field: HTMLInputElement): void {
    const masked = maskPhone(field.value);
    field.value = masked;
    this.form.controls.phone.setValue(masked);
  }

  protected submit(form: HTMLFormElement): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      setTimeout(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    this.sentTo.set(this.form.controls.name.value.trim().split(' ')[0]);
    this.form.reset();
  }
}
