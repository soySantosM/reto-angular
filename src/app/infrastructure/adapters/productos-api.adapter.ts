import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@environments/enviroment';
import {
  ProductoFinancieroDto,
  RespuestaCrearProductoDto,
  RespuestaListaProductosDto,
} from '../dtos/producto-financiero.dto';

@Injectable({ providedIn: 'root' })
export class ProductosApiAdapter {
  private readonly http = inject(HttpClient);
  private readonly rutaProductos = `${environment.apiUrl}/products`;

  obtenerProductos(): Observable<ProductoFinancieroDto[]> {
    return this.http
      .get<RespuestaListaProductosDto>(this.rutaProductos)
      .pipe(map((respuesta) => respuesta.data));
  }

  crearProducto(dto: ProductoFinancieroDto): Observable<ProductoFinancieroDto> {
    return this.http
      .post<RespuestaCrearProductoDto>(this.rutaProductos, dto)
      .pipe(map((respuesta) => respuesta.data));
  }

  actualizarProducto(id: string, dto: ProductoFinancieroDto): Observable<ProductoFinancieroDto> {
    return this.http
      .put<RespuestaCrearProductoDto>(`${this.rutaProductos}/${id}`, dto)
      .pipe(map((respuesta) => respuesta.data));
  }

  eliminarProducto(id: string): Observable<void> {
    return this.http.delete<void>(`${this.rutaProductos}/${id}`);
  }
}
