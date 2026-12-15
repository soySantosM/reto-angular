import { Observable } from 'rxjs';
import { ProductoFinanciero } from '../models/productoFinanciero.model';

export abstract class RepositorioProductos {
  abstract obtenerProductos(): Observable<ProductoFinanciero[]>;
}
