import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductoFinancieroDto } from '../dtos/producto-financiero.dto';

@Injectable({ providedIn: 'root' })
export class ProductosAssetsAdapter {
  private readonly http = inject(HttpClient);
  private readonly rutaAsset = 'assets/mock-productos.json';

  obtenerJsonProductos(): Observable<ProductoFinancieroDto[]> {
    return this.http.get<ProductoFinancieroDto[]>(this.rutaAsset);
  }
}
