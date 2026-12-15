import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { PROVEEDORES_PRODUCTOS } from './di/productos.proveedores';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient(), ...PROVEEDORES_PRODUCTOS],
};
