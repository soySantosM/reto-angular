import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FuenteDatosProductos } from '../../interfaces/lista-productos.interface';
import { InteractorProductos } from '../../../application/interfaces/interactor-productos.interface';
import { firstValueFrom } from 'rxjs';
import { ProductoFinanciero } from '../../../domain/models/productoFinanciero.model';

@Component({
  selector: 'app-listado-productos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListadoProductosComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly interactorProductos = inject(InteractorProductos, { optional: true });

  @Input() fuenteDatos?: FuenteDatosProductos;
  @Input() productosIniciales: ProductoFinanciero[] = [];
  @Input() rutaAgregar = '/productos/nuevo';
  @Input() prefijoRutaEditar = '/productos';

  @Output() productoEliminado = new EventEmitter<string>();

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
    void this.cargarProductos();
  }

  async cargarProductos(): Promise<void> {
    this.cargando.set(true);
    this.mensajeError.set(null);

    try {
      if (this.fuenteDatos) {
        const resultado = await this.fuenteDatos.obtenerProductos();
        this.productos.set(Array.isArray(resultado) ? [...resultado] : []);
      } else if (this.interactorProductos) {
        const resultado = await firstValueFrom(this.interactorProductos.obtenerProductos());
        this.productos.set(Array.isArray(resultado) ? [...resultado] : []);
      } else {
        this.productos.set([...this.productosIniciales]);
      }
    } catch {
      this.mensajeError.set('No se pudieron cargar los productos financieros. Intenta nuevamente.');
    } finally {
      this.cargando.set(false);
    }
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
    void this.router.navigate([this.rutaAgregar]);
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
    void this.router.navigate([this.prefijoRutaEditar, producto.id, 'editar'], {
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

    try {
      if (this.fuenteDatos?.eliminarProducto) {
        await this.fuenteDatos.eliminarProducto(objetivo.id);
      }

      this.productos.update((lista) => lista.filter((item) => item.id !== objetivo.id));
      this.productoAEliminar.set(null);
      this.mensajeExito.set(`Producto "${objetivo.nombre}" eliminado correctamente.`);
      this.productoEliminado.emit(objetivo.id);
    } catch {
      this.mensajeError.set(`No se pudo eliminar el producto "${objetivo.nombre}".`);
      this.productoAEliminar.set(null);
    }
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
