import { Injectable } from '@angular/core';
import { ProductoFinancieroDto } from '../dtos/producto-financiero.dto';
import { ProductoFinanciero } from '@domain/models/productoFinanciero.model';

@Injectable({ providedIn: 'root' })
export class ProductoFinancieroMapper {
  aDominio(dto: ProductoFinancieroDto): ProductoFinanciero {
    return {
      id: dto.id.trim(),
      nombre: dto.name.trim(),
      descripcion: dto.description.trim(),
      logo: dto.logo.trim(),
      fechaLiberacion: dto.date_release,
      fechaRevision: dto.date_revision,
    };
  }

  aListaDominio(dtos: ProductoFinancieroDto[]): ProductoFinanciero[] {
    return Array.isArray(dtos) ? dtos.map((dto) => this.aDominio(dto)) : [];
  }

  aDto(producto: ProductoFinanciero): ProductoFinancieroDto {
    return {
      id: producto.id,
      name: producto.nombre,
      description: producto.descripcion,
      logo: producto.logo,
      date_release: producto.fechaLiberacion,
      date_revision: producto.fechaRevision,
    };
  }
}
