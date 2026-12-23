export type Amenity = 'Piscina' | 'Varanda' | 'Jardim' | 'Garagem coberta';

/** Ponto interativo sobre a foto. Coordenadas em porcentagem da imagem. */
export interface Hotspot {
  readonly x: number;
  readonly y: number;
  readonly title: string;
  readonly text: string;
}

export interface Property {
  readonly slug: string;
  readonly name: string;
  readonly address: string;
  readonly district: string;
  readonly city: string;
  readonly state: string;
  readonly price: number;
  readonly bedrooms: number;
  readonly bathrooms: number;
  readonly parking: number;
  readonly area: number;
  readonly land: number;
  readonly badge?: string;
  readonly summary: string;
  readonly amenities: readonly Amenity[];
  readonly hotspots: readonly Hotspot[];
}

export interface City {
  readonly name: string;
  readonly state: string;
  /** Posição no mapa de 600 x 600. */
  readonly x: number;
  readonly y: number;
}

export type SortKey = 'destaque' | 'menor-preco' | 'maior-preco' | 'area';
