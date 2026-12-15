import { Component, computed, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  CLAVES_ERROR_FORMULARIO,
  REGLAS_VALIDACION_PRODUCTO,
} from '../../constants/mensajesFormulario.constants';
import { DiccionarioService } from '../../services/diccionario.service';
import { TranslatePipe } from '../../utils/translate.pipe';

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

  public readonly diccionario = this.diccionarioService.textos;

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
    fechaRevision: this.fb.control(
      { value: '', disabled: true },
      {
        nonNullable: true,
      },
    ),
  });

  // Convertimos el valor de fechaLiberacion a Signal para calcular fechaRevision con computed()
  private readonly valorFechaLiberacion = toSignal(
    this.formulario.controls.fechaLiberacion.valueChanges,
    { initialValue: '' },
  );

  // Cálculo automático: Fecha Revisión = Fecha Liberación + 1 año exacto
  public readonly fechaRevisionCalculada = computed<string>(() => {
    const liberacion = this.valorFechaLiberacion();
    if (!liberacion) return '';

    const [anio, mes, dia] = liberacion.split('-').map(Number);
    if (!anio || !mes || !dia) return '';

    const siguienteAnio = anio + 1;
    const mesFormateado = String(mes).padStart(2, '0');
    const diaFormateado = String(dia).padStart(2, '0');
    const fechaCalculada = `${siguienteAnio}-${mesFormateado}-${diaFormateado}`;

    this.formulario.controls.fechaRevision.setValue(fechaCalculada, { emitEvent: false });
    return fechaCalculada;
  });

  public tieneError(nombreControl: keyof typeof this.formulario.controls): boolean {
    const control = this.formulario.controls[nombreControl];
    return Boolean(control.invalid && (control.touched || control.dirty));
  }

  public obtenerMensajeError(nombreControl: keyof typeof this.formulario.controls): string {
    const control = this.formulario.controls[nombreControl];

    if (!control.errors) return '';

    if (control.hasError('required')) {
      const claveRequerido =
        nombreControl === 'id'
          ? CLAVES_ERROR_FORMULARIO.ID_REQUERIDO
          : CLAVES_ERROR_FORMULARIO.CAMPO_REQUERIDO;

      return this.diccionarioService.obtenerTexto(claveRequerido);
    }

    if (
      nombreControl === 'id' &&
      (control.hasError('minlength') || control.hasError('maxlength'))
    ) {
      return this.diccionarioService.obtenerTexto(CLAVES_ERROR_FORMULARIO.ID_INVALIDO);
    }

    if (
      nombreControl === 'nombre' &&
      (control.hasError('minlength') || control.hasError('maxlength'))
    ) {
      return this.diccionarioService.obtenerTexto(CLAVES_ERROR_FORMULARIO.LONGITUD_NOMBRE);
    }

    if (
      nombreControl === 'descripcion' &&
      (control.hasError('minlength') || control.hasError('maxlength'))
    ) {
      return this.diccionarioService.obtenerTexto(CLAVES_ERROR_FORMULARIO.LONGITUD_DESCRIPCION);
    }

    if (control.hasError('fechaInvalida')) {
      return this.diccionarioService.obtenerTexto(CLAVES_ERROR_FORMULARIO.FECHA_INVALIDA);
    }

    return '';
  }

  public alReiniciar(): void {
    this.formulario.reset();
  }

  public alEnviar(): void {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) return;

    const datosProducto = this.formulario.getRawValue();
    // Aquí conectaremos el Interactor / Caso de Uso en el siguiente paso
    console.log('Datos listos para la capa Application:', datosProducto);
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
