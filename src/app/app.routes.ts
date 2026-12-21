import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/player/player').then((m) => m.Player) },
  { path: '**', redirectTo: '' },
];
