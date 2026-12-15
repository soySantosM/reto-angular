import { Observable } from 'rxjs';
import { ProductoFinanciero } from '../../domain/models/productoFinanciero.model';

export abstract class InteractorProductos {
  abstract obtenerProductos(): Observable<ProductoFinanciero[]>;
}
