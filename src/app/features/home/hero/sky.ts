type Rgb = readonly [number, number, number];

interface SkyKey {
  readonly hour: number;
  readonly top: Rgb;
  readonly bottom: Rgb;
}

export interface SkyState {
  readonly top: string;
  readonly bottom: string;
  readonly night: boolean;
  /** Posição do sol ou da lua, de 0 (nascente) a 1 (poente). */
  readonly arc: number;
}

export const HOUR_MIN = 5;
export const HOUR_MAX = 22;

const KEYS: readonly SkyKey[] = [
  { hour: 5, top: [38, 22, 68], bottom: [122, 74, 126] },
  { hour: 6.3, top: [128, 166, 224], bottom: [255, 199, 166] },
  { hour: 9, top: [112, 178, 242], bottom: [214, 236, 251] },
  { hour: 12, top: [84, 160, 238], bottom: [200, 230, 250] },
  { hour: 15.5, top: [100, 168, 236], bottom: [224, 234, 242] },
  { hour: 17.3, top: [132, 164, 228], bottom: [255, 200, 162] },
  { hour: 18.3, top: [78, 58, 140], bottom: [216, 108, 88] },
  { hour: 19.3, top: [34, 16, 62], bottom: [98, 48, 108] },
  { hour: 22, top: [18, 7, 36], bottom: [46, 24, 80] },
];

export const isNight = (hour: number) => hour < 5.8 || hour > 17.85;

const mix = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((channel, i) => Math.round(channel + (b[i] - channel) * t)).join(' ')})`;

export function skyAt(hour: number): SkyState {
  const next = Math.max(
    1,
    KEYS.findIndex((key) => key.hour >= hour),
  );
  const from = KEYS[next - 1];
  const to = KEYS[next];
  const t = (hour - from.hour) / (to.hour - from.hour);
  const moon = hour > 18.3;
  return {
    top: mix(from.top, to.top, t),
    bottom: mix(from.bottom, to.bottom, t),
    night: isNight(hour),
    arc: Math.min(1, Math.max(0, moon ? (hour - 17) / 7 : (hour - 5.5) / 13)),
  };
}

export function formatHour(hour: number): string {
  const total = Math.round((hour * 60) / 15) * 15;
  return `${Math.floor(total / 60)}h${String(total % 60).padStart(2, '0')}`;
}
