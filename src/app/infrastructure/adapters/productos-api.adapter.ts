import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@environments/enviroment';
import { ProductoFinancieroDto, RespuestaListaProductosDto } from '../dtos/producto-financiero.dto';

@Injectable({ providedIn: 'root' })
export class ProductosApiAdapter {
  private readonly http = inject(HttpClient);
  private readonly rutaProductos = `${environment.apiUrl}/products`;

  obtenerProductos(): Observable<ProductoFinancieroDto[]> {
    return this.http
      .get<RespuestaListaProductosDto>(this.rutaProductos)
      .pipe(map((respuesta) => respuesta.data));
  }
}
