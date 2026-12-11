import { Component, inject } from '@angular/core';
import { ToastService, ToastTipo } from './toast.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div [class]="'toast ' + t.tipo" role="alert">
          <span class="toast-icon">{{ icono(t.tipo) }}</span>
          <span class="toast-msg">{{ t.mensaje }}</span>
          <button class="toast-close" type="button" aria-label="Cerrar" (click)="toastService.cerrar(t.id)">×</button>
          <span class="toast-bar" [style.animation-duration.ms]="t.duracion"></span>
        </div>
      }
    </div>
  `,
})
export class ToastsComponent {
  toastService = inject(ToastService);

  icono(tipo: ToastTipo): string {
    const iconos: Record<ToastTipo, string> = {
      success: '✓',
      error: '✕',
      warning: '!',
      info: 'i',
    };
    return iconos[tipo];
  }
}