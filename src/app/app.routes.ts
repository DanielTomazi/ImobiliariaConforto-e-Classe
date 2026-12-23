import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { PropertyService } from './core/services/property.service';

const BRAND = 'Conforto e Classe';

const propertyTitle = (route: ActivatedRouteSnapshot) => {
  const property = inject(PropertyService).bySlug(route.params['slug']);
  return `${property?.name ?? 'Imóvel não encontrado'} | ${BRAND}`;
};

export const routes: Routes = [
  {
    path: '',
    title: `${BRAND} | Casas de alto padrão`,
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'imoveis',
    title: `Imóveis | ${BRAND}`,
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'imoveis/:slug',
    title: propertyTitle,
    loadComponent: () => import('./features/property/property-page').then((m) => m.PropertyPage),
  },
  {
    path: 'desenvolvedor',
    title: `Daniel Tomazi | ${BRAND}`,
    loadComponent: () => import('./features/developer/developer').then((m) => m.Developer),
  },
  {
    path: '**',
    title: `Página não encontrada | ${BRAND}`,
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
