import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { RepositorioProductos } from '../../domain/contracts/repositorio-productos.contract';
import { ProductosAssetsAdapter } from '../adapters/productos-assets.adapter';
import { ProductoFinancieroMapper } from '../mappers/producto-financiero.mapper';
import { ProductoFinanciero } from '../../domain/models/productoFinanciero.model';

@Injectable({ providedIn: 'root' })
export class ProductosFinancierosRepositoryImpl extends RepositorioProductos {
  private readonly adaptador = inject(ProductosAssetsAdapter);
  private readonly mapeador = inject(ProductoFinancieroMapper);

  override obtenerProductos(): Observable<ProductoFinanciero[]> {
    return this.adaptador
      .obtenerJsonProductos()
      .pipe(map((dtos) => this.mapeador.aListaDominio(dtos)));
  }
}
