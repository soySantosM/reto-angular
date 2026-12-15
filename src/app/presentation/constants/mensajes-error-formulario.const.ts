import { ValidationErrors } from '@angular/forms';
import { CLAVES_ERROR_FORMULARIO } from './validacion-producto';

export type CampoProducto =
  'id' | 'nombre' | 'descripcion' | 'logo' | 'fechaLiberacion' | 'fechaRevision';

/**
 * Retorna el mapa de claves de traducción por código de error para un campo del formulario de producto.
 */
export function mensajesErrorProducto(nombreCampo: CampoProducto): ValidationErrors {
  const mapeoMensajes: Record<CampoProducto, ValidationErrors> = {
    id: {
      required: CLAVES_ERROR_FORMULARIO.ID_REQUERIDO,
      minlength: CLAVES_ERROR_FORMULARIO.ID_INVALIDO,
      maxlength: CLAVES_ERROR_FORMULARIO.ID_INVALIDO,
    },
    nombre: {
      required: CLAVES_ERROR_FORMULARIO.CAMPO_REQUERIDO,
      minlength: CLAVES_ERROR_FORMULARIO.LONGITUD_NOMBRE,
      maxlength: CLAVES_ERROR_FORMULARIO.LONGITUD_NOMBRE,
    },
    descripcion: {
      required: CLAVES_ERROR_FORMULARIO.CAMPO_REQUERIDO,
      minlength: CLAVES_ERROR_FORMULARIO.LONGITUD_DESCRIPCION,
      maxlength: CLAVES_ERROR_FORMULARIO.LONGITUD_DESCRIPCION,
    },
    logo: {
      required: CLAVES_ERROR_FORMULARIO.CAMPO_REQUERIDO,
    },
    fechaLiberacion: {
      required: CLAVES_ERROR_FORMULARIO.CAMPO_REQUERIDO,
      fechaInvalida: CLAVES_ERROR_FORMULARIO.FECHA_INVALIDA,
    },
    fechaRevision: {},
  };

  return mapeoMensajes[nombreCampo] ?? {};
}
