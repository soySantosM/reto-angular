export const CLAVES_ERROR_FORMULARIO = {
  ID_REQUERIDO: 'formularioProducto.errores.idRequerido',
  ID_INVALIDO: 'formularioProducto.errores.idInvalido',
  CAMPO_REQUERIDO: 'formularioProducto.errores.campoRequerido',
  LONGITUD_NOMBRE: 'formularioProducto.errores.longitudNombre',
  LONGITUD_DESCRIPCION: 'formularioProducto.errores.longitudDescripcion',
  FECHA_INVALIDA: 'formularioProducto.errores.fechaInvalida',
} as const;

export const REGLAS_VALIDACION_PRODUCTO = {
  ID_MINIMO: 3,
  ID_MAXIMO: 10,
  NOMBRE_MINIMO: 5,
  NOMBRE_MAXIMO: 100,
  DESCRIPCION_MINIMO: 10,
  DESCRIPCION_MAXIMO: 200,
} as const;
