import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/ads-list/ads-list.component').then(m => m.AdsListComponent) },
  { path: 'new', loadComponent: () => import('./pages/ad-form/ad-form.component').then(m => m.AdFormComponent) },
  { path: 'edit/:id', loadComponent: () => import('./pages/ad-form/ad-form.component').then(m => m.AdFormComponent) },
  { path: '**', redirectTo: '' },
];
