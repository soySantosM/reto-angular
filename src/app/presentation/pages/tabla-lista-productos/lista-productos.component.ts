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
import {
  ErrorRepositorioProductos,
  ProductosFinancierosRepositoryImpl,
} from '@infrastructure/repositories/productos-financieros.repository.impl';

@Component({
  selector: 'app-listado-productos',
  imports: [CommonModule],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListadoProductosComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly interactorProductos = inject(InteractorProductos, { optional: true });
  private readonly repositorioProductos = inject(ProductosFinancierosRepositoryImpl);

  public readonly fuenteDatos = input<FuenteDatosProductos | undefined>(undefined);
  public readonly productosIniciales = input<readonly ProductoFinanciero[]>([]);
  public readonly rutaAgregar = input<string>('/productos/nuevo');
  public readonly prefijoRutaEditar = input<string>('/productos');

  public readonly productoEliminado = output<string>();

  readonly opcionesCantidad: readonly number[] = [5, 10, 20];
  readonly filasEsqueleto: readonly number[] = [1, 2, 3, 4, 5];

  readonly productos = signal<ProductoFinanciero[]>([]);
  readonly terminoBusqueda = signal<string>('');
  readonly cantidadPorPagina = signal<number>(5);
  readonly cargando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);
  readonly mensajeExito = signal<string | null>(null);
  readonly menuAbiertoId = signal<string | null>(null);
  readonly productoAEliminar = signal<ProductoFinanciero | null>(null);
  readonly logosConError = signal<Record<string, boolean>>({});

  readonly productosFiltrados = computed(() => {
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

  readonly productosVisibles = computed(() =>
    this.productosFiltrados().slice(0, this.cantidadPorPagina()),
  );

  ngOnInit(): void {
    this.recuperarMensajeDeNavegacion();
    void this.cargarProductos();
  }

  private recuperarMensajeDeNavegacion(): void {
    const estado = history.state as { mensajeOperacion?: string } | undefined;
    if (!estado?.mensajeOperacion) {
      return;
    }

    this.mensajeExito.set(estado.mensajeOperacion);
    history.replaceState({}, '');
  }

  async cargarProductos(): Promise<void> {
    this.cargando.set(true);
    this.mensajeError.set(null);

    const fuente = this.fuenteDatos();
    const interactor = this.interactorProductos;

    const lista = await this.repositorioProductos
      .cargarListado(
        fuente ? async () => await fuente.obtenerProductos() : undefined,
        interactor ? () => interactor.obtenerProductos() : undefined,
        this.productosIniciales(),
      )
      .catch((error: unknown) => {
        this.mensajeError.set(
          error instanceof ErrorRepositorioProductos
            ? error.message
            : 'No se pudieron cargar los productos financieros. Intenta nuevamente.',
        );
        return null;
      });

    if (lista !== null) {
      this.productos.set(lista);
    }

    this.cargando.set(false);
  }

  alCambiarBusqueda(valor: string): void {
    this.terminoBusqueda.set(valor);
  }

  alCambiarCantidad(valor: string): void {
    const numero = Number(valor);
    if (this.opcionesCantidad.includes(numero)) {
      this.cantidadPorPagina.set(numero);
    }
  }

  alHacerClicAgregar(): void {
    this.menuAbiertoId.set(null);
    void this.router.navigate([this.rutaAgregar()]);
  }

  alternarMenu(idProducto: string, evento: Event): void {
    evento.stopPropagation();
    this.menuAbiertoId.update((actual) => (actual === idProducto ? null : idProducto));
  }

  cerrarMenus(): void {
    this.menuAbiertoId.set(null);
  }

  alEditarProducto(producto: ProductoFinanciero): void {
    this.menuAbiertoId.set(null);
    void this.router.navigate([this.prefijoRutaEditar(), producto.id, 'editar'], {
      state: { producto },
    });
  }

  abrirModalEliminar(producto: ProductoFinanciero): void {
    this.menuAbiertoId.set(null);
    this.productoAEliminar.set(producto);
    this.mensajeError.set(null);
  }

  cancelarEliminacion(): void {
    this.productoAEliminar.set(null);
  }

  async confirmarEliminacion(): Promise<void> {
    const objetivo = this.productoAEliminar();
    if (!objetivo) {
      return;
    }

    this.mensajeError.set(null);
    const fuente = this.fuenteDatos();
    const interactor = this.interactorProductos;

    const eliminarDesdeFuente = fuente?.eliminarProducto
      ? async (id: string) => await fuente.eliminarProducto!(id)
      : interactor
        ? async (id: string) => firstValueFrom(interactor.eliminarProducto(id))
        : undefined;

    const eliminado = await this.repositorioProductos
      .eliminarProductoSeguro(objetivo.id, objetivo.nombre, eliminarDesdeFuente)
      .then(() => true)
      .catch((error: unknown) => {
        this.mensajeError.set(
          error instanceof ErrorRepositorioProductos
            ? error.message
            : `No se pudo eliminar el producto "${objetivo.nombre}".`,
        );
        this.productoAEliminar.set(null);
        return false;
      });

    if (!eliminado) {
      return;
    }

    this.productos.update((lista) => lista.filter((item) => item.id !== objetivo.id));
    this.productoAEliminar.set(null);
    this.mensajeExito.set(`Producto "${objetivo.nombre}" eliminado correctamente.`);
    this.productoEliminado.emit(objetivo.id);
  }

  alFallarLogo(idProducto: string): void {
    this.logosConError.update((actual) => ({
      ...actual,
      [idProducto]: true,
    }));
  }

  limpiarError(): void {
    this.mensajeError.set(null);
  }

  limpiarExito(): void {
    this.mensajeExito.set(null);
  }
}
