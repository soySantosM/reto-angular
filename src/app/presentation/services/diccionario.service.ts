import { Injectable, signal } from '@angular/core';
import textosEs from '@i18n/es.json';
import { DiccionarioEs } from '../interfaces/diccionario-es.interface';

@Injectable({
  providedIn: 'root',
})
export class DiccionarioService {
  public readonly textos = signal<DiccionarioEs>(textosEs);

  public obtenerTexto(clave: string): string {
    const resultado = clave
      .split('.')
      .reduce<unknown>(
        (acumulador, parte) =>
          acumulador && typeof acumulador === 'object'
            ? (acumulador as Record<string, unknown>)[parte]
            : undefined,
        this.textos(),
      );

    return typeof resultado === 'string' ? resultado : clave;
  }

  public obtenerTextoConParametros(clave: string, parametros: Readonly<Record<string, string>>): string {
    const plantilla = this.obtenerTexto(clave);

    return Object.entries(parametros).reduce(
      (resultado, [nombreParametro, valor]) => resultado.replaceAll(`{${nombreParametro}}`, valor),
      plantilla,
    );
  }
}
