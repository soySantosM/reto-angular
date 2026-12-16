import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { InteractorProductos } from '../interfaces/interactor-productos.interface';
import { ObtenerProductosUseCase } from '../use-cases/obtener-productos.use-case';
import { CrearProductoUseCase } from '../use-cases/crear-producto.use-case';
import { ActualizarProductoUseCase } from '../use-cases/actualizar-producto.use-case';
import { EliminarProductoUseCase } from '../use-cases/eliminar-producto.use-case';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

@Injectable({ providedIn: 'root' })
export class ProductosInteractorImpl extends InteractorProductos {
  private readonly casoUsoObtenerProductos = inject(ObtenerProductosUseCase);
  private readonly casoUsoCrearProducto = inject(CrearProductoUseCase);
  private readonly casoUsoActualizarProducto = inject(ActualizarProductoUseCase);
  private readonly casoUsoEliminarProducto = inject(EliminarProductoUseCase);

  override obtenerProductos(): Observable<ProductoFinanciero[]> {
    return this.casoUsoObtenerProductos.ejecutar();
  }

  override crearProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    return this.casoUsoCrearProducto.ejecutar(producto);
  }

  override actualizarProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    return this.casoUsoActualizarProducto.ejecutar(producto);
  }

  override eliminarProducto(id: string): Observable<void> {
    return this.casoUsoEliminarProducto.ejecutar(id);
  }
}
