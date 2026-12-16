import { Observable } from 'rxjs';
import { ProductoFinanciero } from '../models/productoFinanciero.model';

export abstract class RepositorioProductos {
  abstract obtenerProductos(): Observable<ProductoFinanciero[]>;
  abstract crearProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero>;
  abstract actualizarProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero>;
  abstract eliminarProducto(id: string): Observable<void>;
}
