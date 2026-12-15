import { Routes } from '@angular/router';
import { RUTAS_APLICACION } from './presentation/constants/rutas.constants';
import { PaginaRegistroProductoComponent } from './presentation/pages/registrar-producto/resgitro-producto.component';

export const routes: Routes = [
  {
    path: RUTAS_APLICACION.RAIZ,
    redirectTo: RUTAS_APLICACION.REGISTRO_PRODUCTO,
    pathMatch: 'full',
  },
  {
    path: RUTAS_APLICACION.REGISTRO_PRODUCTO,
    component: PaginaRegistroProductoComponent,
  },
  {
    path: RUTAS_APLICACION.COMODIN,
    redirectTo: RUTAS_APLICACION.REGISTRO_PRODUCTO,
  },
];
