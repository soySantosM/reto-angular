import { Provider } from '@angular/core';
import { RepositorioProductos } from '../domain/contracts/repositorio-productos.contract';
import { ProductosFinancierosRepositoryImpl } from '../infrastructure/repositories/productos-financieros.repository.impl';
import { InteractorProductos } from '../application/interfaces/interactor-productos.interface';
import { ProductosInteractorImpl } from '../application/interactors/productos.interactor.impl';

export const PROVEEDORES_PRODUCTOS: Provider[] = [
  {
    provide: RepositorioProductos,
    useClass: ProductosFinancierosRepositoryImpl,
  },
  {
    provide: InteractorProductos,
    useClass: ProductosInteractorImpl,
  },
];
