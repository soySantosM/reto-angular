import { ProductoFinanciero } from '../../domain/models/productoFinanciero.model';

export interface FinancialProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

export interface ProductListDataSource {
  getProducts(): Promise<FinancialProduct[]> | FinancialProduct[];
  deleteProduct?(id: string): Promise<void> | void;
}

export interface FuenteDatosProductos {
  obtenerProductos(): Promise<ProductoFinanciero[]> | ProductoFinanciero[];
  eliminarProducto?(id: string): Promise<void> | void;
}
