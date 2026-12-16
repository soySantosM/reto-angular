export interface DiccionarioEs {
  encabezado: {
    tituloBanco: string;
  };
  formularioProducto: {
    titulo: string;
    etiquetas: {
      id: string;
      nombre: string;
      descripcion: string;
      logo: string;
      fechaLiberacion: string;
      fechaRevision: string;
    };
    marcadores: {
      nombre: string;
    };
    botones: {
      reiniciar: string;
      enviar: string;
      enviando: string;
    };
    errores: {
      idRequerido: string;
      idInvalido: string;
      campoRequerido: string;
      longitudNombre: string;
      longitudDescripcion: string;
      fechaInvalida: string;
    };
    mensajes: {
      actualizadoExito: string;
      registradoExito: string;
      errorActualizarGenerico: string;
      errorRegistrarGenerico: string;
    };
  };
  listadoProductos: {
    marca: {
      ariaLabel: string;
      linea1: string;
      linea2: string;
    };
    busqueda: {
      etiquetaOculta: string;
      marcador: string;
    };
    botones: {
      agregar: string;
      editar: string;
      eliminar: string;
      cancelar: string;
    };
    tabla: {
      columnas: {
        logo: string;
        nombre: string;
        descripcion: string;
        fechaLiberacion: string;
        fechaReestructuracion: string;
        accionesOculta: string;
      };
      info: {
        descripcionTitulo: string;
        descripcionAria: string;
        fechaLiberacionTitulo: string;
        fechaLiberacionAria: string;
        fechaReestructuracionTitulo: string;
        fechaReestructuracionAria: string;
      };
      estadoVacio: string;
      cargandoAria: string;
    };
    paginacion: {
      resultadosSufijo: string;
      cantidadEtiquetaOculta: string;
    };
    mensajes: {
      accionesAria: string;
      preguntaEliminar: string;
    };
  };
}
