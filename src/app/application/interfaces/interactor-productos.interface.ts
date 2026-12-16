import { Observable } from 'rxjs';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

export abstract class InteractorProductos {
  abstract obtenerProductos(): Observable<ProductoFinanciero[]>;
  abstract crearProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero>;
  abstract actualizarProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero>;
  abstract eliminarProducto(id: string): Observable<void>;
}
