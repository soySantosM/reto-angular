export type CantidadPorPagina = 5 | 10 | 20;

export const OPCIONES_CANTIDAD_PAGINA: readonly CantidadPorPagina[] = [5, 10, 20];

export const CANTIDAD_PAGINA_PREDETERMINADA: CantidadPorPagina = 5;

export function esCantidadPaginaValida(valor: number): valor is CantidadPorPagina {
  return (OPCIONES_CANTIDAD_PAGINA as readonly number[]).includes(valor);
}

export const FILAS_ESQUELETO: readonly number[] = [1, 2, 3, 4, 5];

export const RUTA_AGREGAR_PREDETERMINADA = '/productos/nuevo';

export const PREFIJO_RUTA_EDITAR_PREDETERMINADO = '/productos';

export const CLAVES_MENSAJES_LISTADO = {
  ACCIONES_ARIA: 'listadoProductos.mensajes.accionesAria',
  PREGUNTA_ELIMINAR: 'listadoProductos.mensajes.preguntaEliminar',
} as const;
