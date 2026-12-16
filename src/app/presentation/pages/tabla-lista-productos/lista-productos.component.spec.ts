import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ListadoProductosComponent } from './lista-productos.component';
import {
  ErrorRepositorioProductos,
  ProductosFinancierosRepositoryImpl,
} from '@infrastructure/repositories/productos-financieros.repository.impl';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

describe('ListadoProductosComponent', () => {
  let fixture: ComponentFixture<ListadoProductosComponent>;
  let component: ListadoProductosComponent;
  let repositorioMock: {
    cargarListado: ReturnType<typeof vi.fn>;
    eliminarProductoSeguro: ReturnType<typeof vi.fn>;
  };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  const productos: ProductoFinanciero[] = [
    {
      id: 'trj-crd',
      nombre: 'Tarjeta de Crédito',
      descripcion: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://logo.test/tarjeta.jpg',
      fechaLiberacion: '2023-02-01',
      fechaRevision: '2024-02-01',
    },
    {
      id: 'crd-hip',
      nombre: 'Crédito Hipotecario',
      descripcion: 'Financiamiento para adquisición de vivienda',
      logo: 'https://logo.test/hipotecario.jpg',
      fechaLiberacion: '2023-03-01',
      fechaRevision: '2024-03-01',
    },
  ];

  async function inicializarConProductosCargados(): Promise<void> {
    const cargaOriginal = component.cargarProductos.bind(component);
    let resolverCarga!: () => void;
    const cargaCompletada = new Promise<void>((resolve) => {
      resolverCarga = resolve;
    });
    component.cargarProductos = async () => {
      await cargaOriginal();
      resolverCarga();
    };

    fixture.detectChanges();
    await cargaCompletada;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    repositorioMock = {
      cargarListado: vi.fn().mockResolvedValue([...productos]),
      eliminarProductoSeguro: vi.fn().mockResolvedValue(undefined),
    };
    routerMock = { navigate: vi.fn().mockResolvedValue(true) };

    await TestBed.configureTestingModule({
      imports: [ListadoProductosComponent],
      providers: [
        { provide: ProductosFinancierosRepositoryImpl, useValue: repositorioMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoProductosComponent);
    component = fixture.componentInstance;
  });

  it('debe crearse', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('carga de productos', () => {
    it('debe cargar los productos exitosamente al iniciar', async () => {
      await inicializarConProductosCargados();

      expect(repositorioMock.cargarListado).toHaveBeenCalledWith(
        undefined,
        undefined,
        component.productosIniciales(),
      );
      expect(component.productos()).toEqual(productos);
      expect(component.cargando()).toBe(false);
      expect(component.mensajeError()).toBeNull();
    });

    it('debe envolver la fuenteDatos cuando está definida', async () => {
      const obtenerProductos = vi.fn().mockResolvedValue(productos);
      fixture.componentRef.setInput('fuenteDatos', { obtenerProductos });

      await inicializarConProductosCargados();

      const [envoltorioFuente] = repositorioMock.cargarListado.mock.calls[0];
      expect(typeof envoltorioFuente).toBe('function');

      await envoltorioFuente();
      expect(obtenerProductos).toHaveBeenCalled();
    });

    it('debe mostrar el mensaje de error del repositorio cuando falla la carga', async () => {
      repositorioMock.cargarListado.mockRejectedValueOnce(
        new ErrorRepositorioProductos('Error personalizado de carga'),
      );

      await inicializarConProductosCargados();

      expect(component.mensajeError()).toBe('Error personalizado de carga');
      expect(component.cargando()).toBe(false);
    });

    it('debe mostrar un mensaje genérico cuando la carga falla por un error desconocido', async () => {
      repositorioMock.cargarListado.mockRejectedValueOnce(new Error('boom'));

      await inicializarConProductosCargados();

      expect(component.mensajeError()).toBe(
        'No se pudieron cargar los productos financieros. Intenta nuevamente.',
      );
    });
  });

  describe('búsqueda y paginación', () => {
    it('debe filtrar productos por término de búsqueda', async () => {
      await inicializarConProductosCargados();

      component.alCambiarBusqueda('hipotecario');

      expect(component.productosFiltrados()).toEqual([productos[1]]);
    });

    it('debe retornar todos los productos cuando la búsqueda está vacía', async () => {
      await inicializarConProductosCargados();

      component.alCambiarBusqueda('   ');

      expect(component.productosFiltrados()).toEqual(productos);
    });

    it('debe actualizar la cantidad por página con un valor permitido', () => {
      component.alCambiarCantidad('10');
      expect(component.cantidadPorPagina()).toBe(10);
    });

    it('debe ignorar valores de cantidad no permitidos', () => {
      component.alCambiarCantidad('7');
      expect(component.cantidadPorPagina()).toBe(5);
    });

    it('debe limitar productosVisibles según la cantidad por página', () => {
      const productosExtendidos: ProductoFinanciero[] = Array.from({ length: 8 }, (_, indice) => ({
        id: `prod-${indice}`,
        nombre: `Producto ${indice}`,
        descripcion: 'Descripción de prueba',
        logo: 'https://logo.test/producto.jpg',
        fechaLiberacion: '2023-01-01',
        fechaRevision: '2024-01-01',
      }));

      component.productos.set(productosExtendidos);
      component.alCambiarCantidad('5');

      expect(component.productosVisibles().length).toBe(5);
    });
  });

  describe('navegación', () => {
    it('debe navegar a la ruta de agregar y cerrar el menú contextual', () => {
      component.menuAbiertoId.set(productos[0].id);

      component.alHacerClicAgregar();

      expect(component.menuAbiertoId()).toBeNull();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/productos/nuevo']);
    });

    it('debe navegar a una ruta de agregar personalizada', () => {
      fixture.componentRef.setInput('rutaAgregar', '/custom/nuevo');

      component.alHacerClicAgregar();

      expect(routerMock.navigate).toHaveBeenCalledWith(['/custom/nuevo']);
    });

    it('debe navegar al formulario de edición con el estado del producto y cerrar el menú', () => {
      component.menuAbiertoId.set(productos[0].id);

      component.alEditarProducto(productos[0]);

      expect(component.menuAbiertoId()).toBeNull();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/productos', productos[0].id, 'editar'], {
        state: { producto: productos[0] },
      });
    });

    it('debe navegar al formulario de edición usando un prefijo de ruta personalizado', () => {
      fixture.componentRef.setInput('prefijoRutaEditar', '/custom');

      component.alEditarProducto(productos[0]);

      expect(routerMock.navigate).toHaveBeenCalledWith(['/custom', productos[0].id, 'editar'], {
        state: { producto: productos[0] },
      });
    });
  });

  describe('menú contextual', () => {
    it('debe alternar el menú contextual de un producto y detener la propagación', () => {
      const evento = new Event('click');
      const stopPropagationSpy = vi.spyOn(evento, 'stopPropagation');

      component.alternarMenu(productos[0].id, evento);
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(component.menuAbiertoId()).toBe(productos[0].id);

      component.alternarMenu(productos[0].id, evento);
      expect(component.menuAbiertoId()).toBeNull();
    });

    it('debe cerrar el menú contextual', () => {
      component.menuAbiertoId.set(productos[0].id);
      component.cerrarMenus();
      expect(component.menuAbiertoId()).toBeNull();
    });
  });

  describe('eliminación de productos', () => {
    it('debe abrir el modal de eliminación y limpiar el error previo', () => {
      component.mensajeError.set('error previo');

      component.abrirModalEliminar(productos[0]);

      expect(component.productoAEliminar()).toEqual(productos[0]);
      expect(component.mensajeError()).toBeNull();
    });

    it('debe cancelar la eliminación', () => {
      component.productoAEliminar.set(productos[0]);
      component.cancelarEliminacion();
      expect(component.productoAEliminar()).toBeNull();
    });

    it('no debe hacer nada si se confirma sin un producto seleccionado', async () => {
      await component.confirmarEliminacion();
      expect(repositorioMock.eliminarProductoSeguro).not.toHaveBeenCalled();
    });

    it('debe eliminar el producto seleccionado y emitir el evento correspondiente', async () => {
      await inicializarConProductosCargados();

      const idsEmitidos: string[] = [];
      component.productoEliminado.subscribe((id) => idsEmitidos.push(id));
      component.productoAEliminar.set(productos[0]);

      await component.confirmarEliminacion();

      expect(repositorioMock.eliminarProductoSeguro).toHaveBeenCalledWith(
        productos[0].id,
        productos[0].nombre,
        undefined,
      );
      expect(component.productos()).toEqual([productos[1]]);
      expect(component.productoAEliminar()).toBeNull();
      expect(component.mensajeExito()).toBe(
        `Producto "${productos[0].nombre}" eliminado correctamente.`,
      );
      expect(idsEmitidos).toEqual([productos[0].id]);
    });

    it('debe delegar la eliminación a la fuenteDatos cuando está definida', async () => {
      const eliminarProducto = vi.fn().mockResolvedValue(undefined);
      fixture.componentRef.setInput('fuenteDatos', {
        obtenerProductos: vi.fn().mockResolvedValue(productos),
        eliminarProducto,
      });
      await inicializarConProductosCargados();

      component.productoAEliminar.set(productos[0]);
      await component.confirmarEliminacion();

      const [, , eliminarDesdeFuente] = repositorioMock.eliminarProductoSeguro.mock.calls[0];
      await eliminarDesdeFuente(productos[0].id);
      expect(eliminarProducto).toHaveBeenCalledWith(productos[0].id);
    });

    it('debe mostrar el mensaje de error del repositorio si la eliminación falla', async () => {
      await inicializarConProductosCargados();
      repositorioMock.eliminarProductoSeguro.mockRejectedValueOnce(
        new ErrorRepositorioProductos('No se pudo eliminar'),
      );

      component.productoAEliminar.set(productos[0]);
      await component.confirmarEliminacion();

      expect(component.mensajeError()).toBe('No se pudo eliminar');
      expect(component.productoAEliminar()).toBeNull();
      expect(component.productos()).toEqual(productos);
    });

    it('debe mostrar un mensaje genérico si la eliminación falla por un error desconocido', async () => {
      await inicializarConProductosCargados();
      repositorioMock.eliminarProductoSeguro.mockRejectedValueOnce(new Error('boom'));

      component.productoAEliminar.set(productos[0]);
      await component.confirmarEliminacion();

      expect(component.mensajeError()).toBe(
        `No se pudo eliminar el producto "${productos[0].nombre}".`,
      );
    });
  });

  describe('estado de logos y mensajes', () => {
    it('debe marcar el logo con error cuando falla la carga de la imagen', () => {
      component.alFallarLogo(productos[0].id);
      expect(component.logosConError()).toEqual({ [productos[0].id]: true });
    });

    it('debe limpiar el mensaje de error', () => {
      component.mensajeError.set('algo falló');
      component.limpiarError();
      expect(component.mensajeError()).toBeNull();
    });

    it('debe limpiar el mensaje de éxito', () => {
      component.mensajeExito.set('éxito');
      component.limpiarExito();
      expect(component.mensajeExito()).toBeNull();
    });
  });

  describe('plantilla', () => {
    it('debe mostrar el ícono y el título de la marca', async () => {
      await inicializarConProductosCargados();

      const icono = fixture.nativeElement.querySelector('.icono-marca');
      expect(icono).toBeTruthy();
      expect(fixture.nativeElement.textContent).toContain('PICHINCHA');
    });

    it('debe navegar al formulario de registro al hacer clic en Agregar', async () => {
      await inicializarConProductosCargados();

      const botonAgregar: HTMLButtonElement = fixture.nativeElement.querySelector('.boton-primario');
      botonAgregar.click();

      expect(routerMock.navigate).toHaveBeenCalledWith(['/productos/nuevo']);
    });

    it('debe mostrar las filas de esqueleto mientras carga', () => {
      repositorioMock.cargarListado.mockReturnValue(new Promise(() => {}));

      fixture.detectChanges();

      const filasEsqueleto = fixture.nativeElement.querySelectorAll('.fila-esqueleto');
      expect(filasEsqueleto.length).toBe(5);
    });

    it('debe mostrar el estado vacío cuando no hay coincidencias', async () => {
      await inicializarConProductosCargados();

      component.alCambiarBusqueda('producto-inexistente');
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain(
        'No se encontraron productos financieros que coincidan con el criterio.',
      );
    });

    it('debe actualizar la cantidad mostrada desde el selector', async () => {
      await inicializarConProductosCargados();

      const selector: HTMLSelectElement = fixture.nativeElement.querySelector('.selector-cantidad');
      selector.value = '10';
      selector.dispatchEvent(new Event('change'));

      expect(component.cantidadPorPagina()).toBe(10);
    });

    it('debe actualizar el término de búsqueda desde el campo de texto', async () => {
      await inicializarConProductosCargados();

      const campoBusqueda: HTMLInputElement = fixture.nativeElement.querySelector('.campo-busqueda');
      campoBusqueda.value = 'hipotecario';
      campoBusqueda.dispatchEvent(new Event('input'));

      expect(component.terminoBusqueda()).toBe('hipotecario');
    });

    it('debe mostrar el avatar con iniciales cuando falla la carga del logo', async () => {
      await inicializarConProductosCargados();

      const imagen: HTMLImageElement = fixture.nativeElement.querySelector('.imagen-producto');
      imagen.dispatchEvent(new Event('error'));
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.avatar-logo')).toBeTruthy();
    });

    it('debe cerrar el menú contextual al hacer clic fuera de él', async () => {
      await inicializarConProductosCargados();

      const botonMenu: HTMLButtonElement = fixture.nativeElement.querySelector('.boton-menu');
      botonMenu.click();
      fixture.detectChanges();
      expect(component.menuAbiertoId()).not.toBeNull();

      const seccion: HTMLElement = fixture.nativeElement.querySelector('.contenedor-listado');
      seccion.click();
      fixture.detectChanges();
      expect(component.menuAbiertoId()).toBeNull();
    });

    it('debe abrir el modal de confirmación y eliminar al hacer clic en Eliminar', async () => {
      await inicializarConProductosCargados();

      const botonMenu: HTMLButtonElement = fixture.nativeElement.querySelector('.boton-menu');
      botonMenu.click();
      fixture.detectChanges();

      const botonEliminar: HTMLButtonElement =
        fixture.nativeElement.querySelector('.opcion-menu--peligro');
      botonEliminar.click();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.fondo-modal')).toBeTruthy();

      const botonConfirmar: HTMLButtonElement = fixture.nativeElement.querySelector(
        '.acciones-modal .boton-primario',
      );
      botonConfirmar.click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.fondo-modal')).toBeFalsy();
      expect(fixture.nativeElement.querySelector('.alerta-exito')).toBeTruthy();
    });

    it('debe cancelar la eliminación desde el modal sin eliminar el producto', async () => {
      await inicializarConProductosCargados();

      const botonMenu: HTMLButtonElement = fixture.nativeElement.querySelector('.boton-menu');
      botonMenu.click();
      fixture.detectChanges();

      const botonEliminar: HTMLButtonElement =
        fixture.nativeElement.querySelector('.opcion-menu--peligro');
      botonEliminar.click();
      fixture.detectChanges();

      const botonCancelar: HTMLButtonElement = fixture.nativeElement.querySelector(
        '.acciones-modal .boton-secundario',
      );
      botonCancelar.click();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.fondo-modal')).toBeFalsy();
      expect(repositorioMock.eliminarProductoSeguro).not.toHaveBeenCalled();
    });

    it('debe mostrar y cerrar la alerta de error', async () => {
      repositorioMock.cargarListado.mockRejectedValueOnce(new Error('boom'));

      await inicializarConProductosCargados();

      expect(fixture.nativeElement.querySelector('.alerta-error')).toBeTruthy();

      const botonCerrar: HTMLButtonElement = fixture.nativeElement.querySelector(
        '.alerta-error .boton-cerrar-alerta',
      );
      botonCerrar.click();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.alerta-error')).toBeFalsy();
    });
  });
});
