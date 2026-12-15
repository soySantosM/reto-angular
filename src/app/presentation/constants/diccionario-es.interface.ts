export interface DiccionarioEs {
  ENCABEZADO: {
    TITULO_BANCO: string;
  };
  FORMULARIO_PRODUCTO: {
    TITULO: string;
    ETIQUETAS: {
      ID: string;
      NOMBRE: string;
      DESCRIPCION: string;
      LOGO: string;
      FECHA_LIBERACION: string;
      FECHA_REVISION: string;
    };
    MARCADORES: {
      NOMBRE: string;
    };
    BOTONES: {
      REINICIAR: string;
      ENVIAR: string;
    };
    ERRORES: {
      ID_REQUERIDO: string;
      ID_INVALIDO: string;
      CAMPO_REQUERIDO: string;
      LONGITUD_NOMBRE: string;
      LONGITUD_DESCRIPCION: string;
      FECHA_INVALIDA: string;
    };
  };
}
