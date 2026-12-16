import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RepositorioProductos } from '@domain/contracts/repositorio-productos.contract';

@Injectable({ providedIn: 'root' })
export class EliminarProductoUseCase {
  private readonly repositorio = inject(RepositorioProductos);

  ejecutar(id: string): Observable<void> {
    return this.repositorio.eliminarProducto(id);
  }
}
