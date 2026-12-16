import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

export interface FuenteDatosProductos {
  obtenerProductos(): Promise<ProductoFinanciero[]> | ProductoFinanciero[];
  eliminarProducto?(id: string): Promise<void> | void;
}
