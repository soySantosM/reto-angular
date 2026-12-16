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

  override crearProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    const dto = this.mapeador.aDto(producto);

    return this.adaptador.crearProducto(dto).pipe(
      map((dtoCreado) => this.mapeador.aDominio(dtoCreado)),
      catchError((error: unknown) =>
        throwError(
          () =>
            new ErrorRepositorioProductos(
              this.extraerMensajeServidor(error, 'No se pudo registrar el producto. Intenta nuevamente.'),
              error,
            ),
        ),
      ),
    );
  }

  override actualizarProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    const dto = this.mapeador.aDto(producto);

    return this.adaptador.actualizarProducto(producto.id, dto).pipe(
      map((dtoActualizado) => this.mapeador.aDominio(dtoActualizado)),
      catchError((error: unknown) =>
        throwError(
          () =>
            new ErrorRepositorioProductos(
              this.extraerMensajeServidor(error, 'No se pudo actualizar el producto. Intenta nuevamente.'),
              error,
            ),
        ),
      ),
    );
  }

  override eliminarProducto(id: string): Observable<void> {
    return this.adaptador.eliminarProducto(id).pipe(
      catchError((error: unknown) =>
        throwError(
          () =>
            new ErrorRepositorioProductos(
              this.extraerMensajeServidor(error, 'No se pudo eliminar el producto. Intenta nuevamente.'),
              error,
            ),
        ),
      ),
    );
  }

  private extraerMensajeServidor(error: unknown, mensajePorDefecto: string): string {
    const mensajeServidor = (error as { error?: { message?: string } })?.error?.message;
    return mensajeServidor ?? mensajePorDefecto;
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
