import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RepositorioProductos } from '../../domain/contracts/repositorio-productos.contract';
import { ProductoFinanciero } from '../../domain/models/productoFinanciero.model';

@Injectable({ providedIn: 'root' })
export class ObtenerProductosUseCase {
  private readonly repositorio = inject(RepositorioProductos);

  ejecutar(): Observable<ProductoFinanciero[]> {
    return this.repositorio.obtenerProductos();
  }
}
