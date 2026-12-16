import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FuenteDatosProductos } from '../../interfaces/lista-productos.interface';
import { InteractorProductos } from '@application/interfaces/interactor-productos.interface';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';
import { ProductosFinancierosRepositoryImpl } from '@infrastructure/repositories/productos-financieros.repository.impl';
import { DiccionarioService } from '../../services/diccionario.service';
import { TranslatePipe } from '../../utils/translate.pipe';
import {
  CANTIDAD_PAGINA_PREDETERMINADA,
  CLAVES_MENSAJES_LISTADO,
  CantidadPorPagina,
  FILAS_ESQUELETO,
  OPCIONES_CANTIDAD_PAGINA,
  PREFIJO_RUTA_EDITAR_PREDETERMINADO,
  RUTA_AGREGAR_PREDETERMINADA,
  esCantidadPaginaValida,
} from '../../constants/listado-productos.const';

type EliminadorProducto = (id: string) => Promise<void>;

@Component({
  selector: 'app-listado-productos',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListadoProductosComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly interactorProductos = inject(InteractorProductos, { optional: true });
  private readonly repositorioProductos = inject(ProductosFinancierosRepositoryImpl);
  private readonly diccionarioService = inject(DiccionarioService);

  public readonly fuenteDatos = input<FuenteDatosProductos | undefined>(undefined);
  public readonly productosIniciales = input<readonly ProductoFinanciero[]>([]);
  public readonly rutaAgregar = input<string>(RUTA_AGREGAR_PREDETERMINADA);
  public readonly prefijoRutaEditar = input<string>(PREFIJO_RUTA_EDITAR_PREDETERMINADO);

  public readonly productoEliminado = output<string>();

  public readonly opcionesCantidad: readonly CantidadPorPagina[] = OPCIONES_CANTIDAD_PAGINA;
  public readonly filasEsqueleto: readonly number[] = FILAS_ESQUELETO;

  public readonly productos = signal<ProductoFinanciero[]>([]);
  public readonly terminoBusqueda = signal<string>('');
  public readonly cantidadPorPagina = signal<CantidadPorPagina>(CANTIDAD_PAGINA_PREDETERMINADA);
  public readonly cargando = signal<boolean>(false);
  public readonly menuAbiertoId = signal<string | null>(null);
  public readonly productoAEliminar = signal<ProductoFinanciero | null>(null);
  public readonly logosConError = signal<Record<string, boolean>>({});

  public readonly productosFiltrados = computed<ProductoFinanciero[]>(() => {
    const consulta = this.terminoBusqueda().trim().toLowerCase();
    const lista = this.productos();

    if (!consulta) {
      return lista;
    }

    return lista.filter(
      (item) =>
        item.id.toLowerCase().includes(consulta) ||
        item.nombre.toLowerCase().includes(consulta) ||
        item.descripcion.toLowerCase().includes(consulta),
    );
  });

  public readonly productosVisibles = computed<ProductoFinanciero[]>(() =>
    this.productosFiltrados().slice(0, this.cantidadPorPagina()),
  );

  public ngOnInit(): void {
    void this.cargarProductos();
  }

  public async cargarProductos(): Promise<void> {
    this.cargando.set(true);

    const fuente = this.fuenteDatos();
    const interactor = this.interactorProductos;

    try {
      const lista = await this.repositorioProductos.cargarListado(
        fuente ? async () => fuente.obtenerProductos() : undefined,
        interactor ? () => interactor.obtenerProductos() : undefined,
        this.productosIniciales(),
      );
      this.productos.set(lista);
    } catch {
      /* noop */
    } finally {
      this.cargando.set(false);
    }
  }

  public alCambiarBusqueda(valor: string): void {
    this.terminoBusqueda.set(valor);
  }

  public alCambiarCantidad(valor: string): void {
    const numero = Number(valor);
    if (esCantidadPaginaValida(numero)) {
      this.cantidadPorPagina.set(numero);
    }
  }

  public alHacerClicAgregar(): void {
    this.menuAbiertoId.set(null);
    void this.router.navigate([this.rutaAgregar()]);
  }

  public alternarMenu(idProducto: string, evento: Event): void {
    evento.stopPropagation();
    this.menuAbiertoId.update((actual) => (actual === idProducto ? null : idProducto));
  }

  public cerrarMenus(): void {
    this.menuAbiertoId.set(null);
  }

  public alEditarProducto(producto: ProductoFinanciero): void {
    this.menuAbiertoId.set(null);
    void this.router.navigate([this.prefijoRutaEditar(), producto.id, 'editar'], {
      state: { producto },
    });
  }

  public abrirModalEliminar(producto: ProductoFinanciero): void {
    this.menuAbiertoId.set(null);
    this.productoAEliminar.set(producto);
  }

  public cancelarEliminacion(): void {
    this.productoAEliminar.set(null);
  }

  public async confirmarEliminacion(): Promise<void> {
    const objetivo = this.productoAEliminar();
    if (!objetivo) {
      return;
    }

    const eliminarDesdeFuente = this.resolverEliminadorProducto();

    try {
      await this.repositorioProductos.eliminarProductoSeguro(
        objetivo.id,
        objetivo.nombre,
        eliminarDesdeFuente,
      );
    } catch {
      this.productoAEliminar.set(null);
      return;
    }

    this.productos.update((lista) => lista.filter((item) => item.id !== objetivo.id));
    this.productoAEliminar.set(null);
    this.productoEliminado.emit(objetivo.id);
  }

  public alFallarLogo(idProducto: string): void {
    this.logosConError.update((actual) => ({
      ...actual,
      [idProducto]: true,
    }));
  }

  public obtenerEtiquetaAccionesProducto(nombreProducto: string): string {
    return this.diccionarioService.obtenerTextoConParametros(CLAVES_MENSAJES_LISTADO.ACCIONES_ARIA, {
      nombre: nombreProducto,
    });
  }

  public obtenerPreguntaEliminar(nombreProducto: string): string {
    return this.diccionarioService.obtenerTextoConParametros(
      CLAVES_MENSAJES_LISTADO.PREGUNTA_ELIMINAR,
      { nombre: nombreProducto },
    );
  }

  private resolverEliminadorProducto(): EliminadorProducto | undefined {
    const fuente = this.fuenteDatos();
    const interactor = this.interactorProductos;

    if (fuente?.eliminarProducto) {
      return async (id: string) => fuente.eliminarProducto!(id);
    }

    if (interactor) {
      return async (id: string) => firstValueFrom(interactor.eliminarProducto(id));
    }

    return undefined;
  }
}
