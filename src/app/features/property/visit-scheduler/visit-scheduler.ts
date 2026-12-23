import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { Property } from '../../../core/models/property.model';
import { Icon } from '../../../shared/icon/icon';

const DAYS_AHEAD = 12;
/** Datas fechadas, no formato mês-dia. */
const CLOSED = ['12-25', '1-1'];

/** Próximos dias de atendimento, a partir de amanhã, sem domingos, Natal e Ano-Novo. */
function upcomingDays(): Date[] {
  const days: Date[] = [];
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  while (days.length < DAYS_AHEAD) {
    day.setDate(day.getDate() + 1);
    const closed = CLOSED.includes(`${day.getMonth() + 1}-${day.getDate()}`);
    if (day.getDay() !== 0 && !closed) days.push(new Date(day));
  }
  return days;
}

const pad = (value: number) => String(value).padStart(2, '0');
const stamp = (date: Date) =>
  `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;

@Component({
  selector: 'app-visit-scheduler',
  imports: [DatePipe, Icon],
  templateUrl: './visit-scheduler.html',
  styleUrl: './visit-scheduler.scss',
})
export class VisitScheduler {
  readonly property = input.required<Property>();

  protected readonly days = upcomingDays();
  protected readonly day = signal(this.days[0]);
  protected readonly hour = signal<number | null>(null);

  /** Segunda a sexta até 17h, sábado das 9h às 14h (última visita uma hora antes de fechar). */
  protected readonly hours = computed(() =>
    this.day().getDay() === 6 ? [9, 10, 11, 12, 13, 14] : [8, 9, 10, 11, 14, 15, 16, 17],
  );

  protected selectDay(day: Date): void {
    this.day.set(day);
    const hour = this.hour();
    if (hour !== null && !this.hours().includes(hour)) this.hour.set(null);
  }

  /** Gera um arquivo .ics, aceito por Google Agenda, Outlook e Apple Calendar. */
  protected download(): void {
    const hour = this.hour();
    if (hour === null) return;
    const p = this.property();
    const start = new Date(this.day());
    start.setHours(hour);
    const end = new Date(start);
    end.setHours(hour + 1);

    const escape = (text: string) => text.replace(/[\\,;]/g, '\\$&');
    const file = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Conforto e Classe//Visitas//PT',
      'BEGIN:VEVENT',
      `UID:${p.slug}-${stamp(start)}@confortoeclasse`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${escape(`Visita: ${p.name}`)}`,
      `LOCATION:${escape(`${p.address}, ${p.city}, ${p.state}`)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `visita-${p.slug}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
