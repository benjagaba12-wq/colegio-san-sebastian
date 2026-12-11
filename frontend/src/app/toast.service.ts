import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  tipo: ToastTipo;
  mensaje: string;
  duracion: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private siguienteId = 0;
  readonly toasts = signal<Toast[]>([]);

  exito(mensaje: string) { this.mostrar('success', mensaje); }
  error(mensaje: string) { this.mostrar('error', mensaje, 6000); }
  aviso(mensaje: string) { this.mostrar('warning', mensaje, 5000); }
  info(mensaje: string) { this.mostrar('info', mensaje); }

  cerrar(id: number) {
    this.toasts.update(lista => lista.filter(t => t.id !== id));
  }

  private mostrar(tipo: ToastTipo, mensaje: string, duracion = 4000) {
    const id = ++this.siguienteId;
    this.toasts.update(lista => [...lista, { id, tipo, mensaje, duracion }]);
    setTimeout(() => this.cerrar(id), duracion);
  }
}