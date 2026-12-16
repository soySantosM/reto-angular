import { Component, computed, effect, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { REGLAS_VALIDACION_PRODUCTO } from '../../constants/validacion-producto';

import { DiccionarioService } from '../../services/diccionario.service';
import { TranslatePipe } from '../../utils/translate.pipe';
import {
  CampoProducto,
  mensajesErrorProducto,
} from '../../constants/mensajes-error-formulario.const';
import { InteractorProductos } from '@application/interfaces/interactor-productos.interface';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';
import { ErrorRepositorioProductos } from '@infrastructure/repositories/productos-financieros.repository.impl';

@Component({
  selector: 'app-pagina-registro-producto',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './resgitro-producto.component.html',
  styleUrl: './resgitro-producto.component.scss',
})
export class PaginaRegistroProductoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly diccionarioService = inject(DiccionarioService);
  private readonly interactorProductos = inject(InteractorProductos);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  public readonly diccionario = this.diccionarioService.textos;

  public readonly enviando = signal<boolean>(false);
  public readonly idEdicion = signal<string | null>(this.ruta.snapshot.paramMap.get('id'));
  public readonly enEdicion = computed<boolean>(() => this.idEdicion() !== null);

  public readonly formulario = this.fb.group({
    id: this.fb.control('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(REGLAS_VALIDACION_PRODUCTO.ID_MINIMO),
        Validators.maxLength(REGLAS_VALIDACION_PRODUCTO.ID_MAXIMO),
      ],
    }),
    nombre: this.fb.control('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(REGLAS_VALIDACION_PRODUCTO.NOMBRE_MINIMO),
        Validators.maxLength(REGLAS_VALIDACION_PRODUCTO.NOMBRE_MAXIMO),
      ],
    }),
    descripcion: this.fb.control('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(REGLAS_VALIDACION_PRODUCTO.DESCRIPCION_MINIMO),
        Validators.maxLength(REGLAS_VALIDACION_PRODUCTO.DESCRIPCION_MAXIMO),
      ],
    }),
    logo: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    fechaLiberacion: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, this.validadorFechaHoyOFutura()],
    }),
    fechaRevision: this.fb.control({ value: '', disabled: true }, { nonNullable: true }),
  });

  private readonly valorFechaLiberacion = toSignal(
    this.formulario.controls.fechaLiberacion.valueChanges,
    { initialValue: '' },
  );

  public readonly fechaRevisionCalculada = computed<string>(() => {
    const liberacion = this.valorFechaLiberacion();
    if (!liberacion) return '';

    const [anio, mes, dia] = liberacion.split('-').map(Number);
    if (!anio || !mes || !dia) return '';

    const mesFormateado = String(mes).padStart(2, '0');
    const diaFormateado = String(dia).padStart(2, '0');
    return `${anio + 1}-${mesFormateado}-${diaFormateado}`;
  });

  constructor() {
    effect(() => {
      const fechaCalculada = this.fechaRevisionCalculada();
      this.formulario.controls.fechaRevision.setValue(fechaCalculada, {
        emitEvent: false,
      });
    });

    if (this.enEdicion()) {
      const estado = history.state as { producto?: ProductoFinanciero } | undefined;
      if (estado?.producto) {
        this.formulario.patchValue(estado.producto);
      }
      this.formulario.controls.id.disable();
    }
  }

  /**
   * Retorna el diccionario de mensajes traducidos por código de error para el campo indicado.
   */
  public obtenerMensajesPorCampo(campo: CampoProducto): ValidationErrors {
    const clavesPorError = mensajesErrorProducto(campo);
    const traducidos: ValidationErrors = {};

    for (const [claveError, claveTraduccion] of Object.entries(clavesPorError)) {
      if (typeof claveTraduccion === 'string') {
        traducidos[claveError] = this.diccionarioService.obtenerTexto(claveTraduccion);
      }
    }

    return traducidos;
  }

  public tieneError(nombreControl: CampoProducto): boolean {
    const control = this.formulario.controls[nombreControl];
    return Boolean(control.invalid && (control.touched || control.dirty));
  }

  public obtenerMensajeError(nombreControl: CampoProducto): string {
    const control = this.formulario.controls[nombreControl];
    if (!control.errors) return '';

    if (typeof control.errors['servidor'] === 'string') {
      return control.errors['servidor'];
    }

    const mensajesTraducidos = this.obtenerMensajesPorCampo(nombreControl);
    const codigoErrorActivo = Object.keys(control.errors).find(
      (codigo) => codigo in mensajesTraducidos,
    );

    return codigoErrorActivo ? String(mensajesTraducidos[codigoErrorActivo]) : '';
  }

  public alReiniciar(): void {
    this.formulario.reset();
  }

  public alEnviar(): void {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid || this.enviando()) return;

    this.enviando.set(true);

    const producto: ProductoFinanciero = this.formulario.getRawValue();
    const enEdicion = this.enEdicion();

    const operacion$ = enEdicion
      ? this.interactorProductos.actualizarProducto(producto)
      : this.interactorProductos.crearProducto(producto);

    operacion$.pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => {
        const mensajeOperacion = enEdicion
          ? `Producto "${producto.nombre}" actualizado correctamente.`
          : `Producto "${producto.nombre}" registrado correctamente.`;
        void this.router.navigate(['/productos'], { state: { mensajeOperacion } });
      },
      error: (error: unknown) => {
        const mensaje =
          error instanceof ErrorRepositorioProductos
            ? error.message
            : `No se pudo ${enEdicion ? 'actualizar' : 'registrar'} el producto. Intenta nuevamente.`;

        const controlObjetivo = enEdicion
          ? this.formulario.controls.nombre
          : this.formulario.controls.id;

        controlObjetivo.setErrors({ ...controlObjetivo.errors, servidor: mensaje });
        controlObjetivo.markAsTouched();
      },
    });
  }

  private validadorFechaHoyOFutura(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const fechaTexto = control.value as string;
      if (!fechaTexto) return null;

      const [anio, mes, dia] = fechaTexto.split('-').map(Number);
      const fechaIngresada = new Date(anio, mes - 1, dia);
      const fechaActual = new Date();
      fechaActual.setHours(0, 0, 0, 0);

      return fechaIngresada >= fechaActual ? null : { fechaInvalida: true };
    };
  }
}
