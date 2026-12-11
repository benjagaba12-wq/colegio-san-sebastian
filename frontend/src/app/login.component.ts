import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="card login">
      <div class="login-brand">
        <div class="logo big">SS</div>
        <h2>Bienvenido</h2>
        <p class="muted">Ingresa a tu cuenta para gestionar las prácticas profesionales</p>
      </div>

      <form (ngSubmit)="entrar()">
        <div class="field">
          <label for="username">Usuario</label>
          <input id="username" name="username" [(ngModel)]="username" required
                 autocomplete="username" placeholder="Tu usuario" />
        </div>

        <div class="field">
          <label for="password">Contraseña</label>
          <div class="password-field">
            <input id="password" name="password" [type]="ver() ? 'text' : 'password'"
                   [(ngModel)]="password" required autocomplete="current-password"
                   placeholder="Tu contraseña" />
            <button type="button" class="eye-btn"
                    title="Mantén presionado para ver la contraseña"
                    aria-label="Mantén presionado para ver la contraseña"
                    (pointerdown)="mostrar()"
                    (pointerup)="ocultar()"
                    (pointerleave)="ocultar()"
                    (pointercancel)="ocultar()"
                    (blur)="ocultar()"
                    (contextmenu)="$event.preventDefault()"
                    (keydown.space)="mostrar(); $event.preventDefault()"
                    (keyup.space)="ocultar()"
                    (keydown.enter)="mostrar(); $event.preventDefault()"
                    (keyup.enter)="ocultar()">
              @if (ver()) {
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              } @else {
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              }
            </button>
          </div>
        </div>

        @if (error()) { <p class="alert-inline">{{ error() }}</p> }

        <button class="btn block" type="submit" [disabled]="enviando()">
          {{ enviando() ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  username = '';
  password = '';
  error = signal('');
  enviando = signal(false);
  ver = signal(false);

  mostrar() { this.ver.set(true); }
  ocultar() { this.ver.set(false); }

  entrar() {
    if (!this.username.trim() || !this.password) {
      this.error.set('Ingresa tu usuario y tu contraseña.');
      return;
    }
    this.error.set('');
    this.enviando.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: user => {
        this.toast.exito(`Bienvenido/a, ${user.nombre}`);
        this.router.navigate(['/practicas']);
      },
      error: err => {
        this.enviando.set(false);
        if (err.status === 401) {
          this.error.set('Usuario o contraseña incorrectos.');
        }
      },
    });
  }
}