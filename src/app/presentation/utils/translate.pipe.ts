import { Pipe, PipeTransform, inject } from '@angular/core';
import { DiccionarioService } from '../services/diccionario.service';

@Pipe({
  name: 'translate',
  standalone: true,
})
export class TranslatePipe implements PipeTransform {
  private readonly diccionarioService = inject(DiccionarioService);

  public transform(clave: string): string {
    return this.diccionarioService.obtenerTexto(clave);
  }
}
