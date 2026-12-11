import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { ToastsComponent } from './toasts.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ToastsComponent],
  template: `
    <header>
      <a class="brand" routerLink="/practicas">
        <div class="logo">SS</div>
        <div>
          <h1>Colegio San Sebastián</h1>
          <span class="subtitle">Prácticas Profesionales</span>
        </div>
      </a>
      @if (auth.user(); as u) {
        <div class="user">
          @if (auth.esProfesor()) {
            <a class="btn secondary" routerLink="/estudiantes">Estudiantes</a>
          }
          <div class="user-info">
            <span class="user-name">{{ u.nombre }}</span>
            <span class="badge">{{ u.rol === 'PROFESOR' ? 'Profesor' : 'Estudiante' }}</span>
          </div>
          <button class="btn secondary" (click)="salir()">Salir</button>
        </div>
      }
    </header>
    <main><router-outlet /></main>
    <app-toasts />
  `
})
export class AppComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  salir() {
    this.auth.logout();
    this.toast.info('Cerraste sesión correctamente.');
    this.router.navigate(['/login']);
  }
}