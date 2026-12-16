import { WritableSignal } from '@angular/core';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

export interface EstadoNavegacionRegistro {
  producto?: ProductoFinanciero;
}

export interface ValoresFormularioProducto {
  id: string;
  nombre: string;
  descripcion: string;
  logo: string;
  fechaLiberacion: string;
}

export interface GrupoFormularioProducto {
  id: WritableSignal<string>;
  nombre: WritableSignal<string>;
  descripcion: WritableSignal<string>;
  logo: WritableSignal<string>;
  fechaLiberacion: WritableSignal<string>;
  tocados: WritableSignal<Record<keyof ValoresFormularioProducto, boolean>>;
}
