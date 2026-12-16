import { Injectable, inject } from '@angular/core';
import { Observable, catchError, firstValueFrom, map, throwError } from 'rxjs';
import { RepositorioProductos } from '@domain/contracts/repositorio-productos.contract';
import { ProductosApiAdapter } from '../adapters/productos-api.adapter';
import { ProductoFinancieroMapper } from '../mappers/producto-financiero.mapper';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

export class ErrorRepositorioProductos extends Error {
  constructor(
    message: string,
    public readonly causa?: unknown,
  ) {
    super(message);
    this.name = 'ErrorRepositorioProductos';
  }
}

@Injectable({ providedIn: 'root' })
export class ProductosFinancierosRepositoryImpl extends RepositorioProductos {
  private readonly adaptador = inject(ProductosApiAdapter);
  private readonly mapeador = inject(ProductoFinancieroMapper);

  override obtenerProductos(): Observable<ProductoFinanciero[]> {
    return this.adaptador.obtenerProductos().pipe(
      map((dtos) => this.mapeador.aListaDominio(dtos)),
      catchError((error: unknown) =>
        throwError(
          () =>
            new ErrorRepositorioProductos(
              'No se pudieron cargar los productos financieros. Intenta nuevamente.',
              error,
            ),
        ),
      ),
    );
  }

  async cargarListado(
    obtenerDesdeFuente?: () => ProductoFinanciero[] | Promise<ProductoFinanciero[]>,
    obtenerDesdeInteractor?: () => Observable<ProductoFinanciero[]>,
    productosIniciales: readonly ProductoFinanciero[] = [],
  ): Promise<ProductoFinanciero[]> {
    try {
      if (obtenerDesdeFuente) {
        const resultado = await obtenerDesdeFuente();
        return Array.isArray(resultado) ? [...resultado] : [];
      }

      if (obtenerDesdeInteractor) {
        const resultado = await firstValueFrom(obtenerDesdeInteractor());
        return Array.isArray(resultado) ? [...resultado] : [];
      }

      return Array.isArray(productosIniciales) ? [...productosIniciales] : [];
    } catch (error: unknown) {
      if (error instanceof ErrorRepositorioProductos) {
        throw error;
      }
      throw new ErrorRepositorioProductos(
        'No se pudieron cargar los productos financieros. Intenta nuevamente.',
        error,
      );
    }
  }

  async eliminarProductoSeguro(
    idProducto: string,
    nombreProducto: string,
    eliminarDesdeFuente?: (id: string) => void | Promise<void>,
  ): Promise<void> {
    try {
      if (eliminarDesdeFuente) {
        await eliminarDesdeFuente(idProducto);
      }
    } catch (error: unknown) {
      throw new ErrorRepositorioProductos(
        `No se pudo eliminar el producto "${nombreProducto}".`,
        error,
      );
    }
  }
}
