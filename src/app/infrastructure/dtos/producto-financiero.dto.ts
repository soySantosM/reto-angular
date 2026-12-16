export interface ProductoFinancieroDto {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

export interface RespuestaListaProductosDto {
  data: ProductoFinancieroDto[];
}

export interface RespuestaCrearProductoDto {
  message: string;
  data: ProductoFinancieroDto;
}
