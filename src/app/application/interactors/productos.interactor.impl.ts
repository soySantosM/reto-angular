import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { InteractorProductos } from '../interfaces/interactor-productos.interface';
import { ObtenerProductosUseCase } from '../use-cases/obtener-productos.use-case';
import { ProductoFinanciero } from '../../domain/models/productoFinanciero.model';

@Injectable({ providedIn: 'root' })
export class ProductosInteractorImpl extends InteractorProductos {
  private readonly casoUsoObtenerProductos = inject(ObtenerProductosUseCase);

  override obtenerProductos(): Observable<ProductoFinanciero[]> {
    return this.casoUsoObtenerProductos.ejecutar();
  }
}
