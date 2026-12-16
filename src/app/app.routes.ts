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
    path: 'productos/nuevo',
    loadComponent: () =>
      import('./presentation/pages/registrar-producto/resgitro-producto.component').then(
        (m) => m.PaginaRegistroProductoComponent,
      ),
  },
  {
    path: 'productos/:id/editar',
    loadComponent: () =>
      import('./presentation/pages/registrar-producto/resgitro-producto.component').then(
        (m) => m.PaginaRegistroProductoComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'productos',
  },
];
