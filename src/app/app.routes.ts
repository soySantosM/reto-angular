import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'productos',
    pathMatch: 'full',
  },
  {
    path: 'productos',
    loadComponent: () =>
      import('./presentation/pages/tabla-lista-productos/lista-productos.component').then(
        (m) => m.ListadoProductosComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'productos',
  },
];
