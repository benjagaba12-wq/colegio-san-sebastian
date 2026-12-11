import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PracticaService } from './practica.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-estudiante-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="toolbar">
      <div>
        <h2>Agregar estudiante</h2>
        <p class="muted">Crea una cuenta para que el estudiante pueda iniciar sesión y registrar sus prácticas.</p>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="guardar()">
      <section class="form-section">
        <h3>Datos de la cuenta</h3>
        <div class="fields">
          <label class="full">Nombre completo <span class="req">*</span>
            <input formControlName="nombre" placeholder="Ej: Juan Pérez" autocomplete="off" />
          </label>

          <div class="field">
            <label for="username">Usuario <span class="req">*</span></label>
            <input id="username" formControlName="username" placeholder="Ej: est.perez" autocomplete="off" />
            <p class="hint">3 a 30 caracteres: letras, números, punto, guion o guion bajo. Se guarda en minúsculas.</p>
          </div>

          <div class="field">
            <label for="password">Contraseña <span class="req">*</span></label>
            <div class="password-field">
              <input id="password" formControlName="password" [type]="ver() ? 'text' : 'password'"
                     placeholder="Mínimo 6 caracteres" autocomplete="new-password" />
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
        </div>
      </section>

      <div class="actions end">
        <a class="btn secondary" routerLink="/estudiantes">Volver a estudiantes</a>
        <button class="btn" type="submit" [disabled]="enviando()">
          {{ enviando() ? 'Creando...' : 'Crear estudiante' }}
        </button>
      </div>
    </form>
  `,
})
export class EstudianteFormComponent {
  private fb = inject(FormBuilder);
  private svc = inject(PracticaService);
  private toast = inject(ToastService);

  enviando = signal(false);
  ver = signal(false);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    username: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9._-]{3,30}$/)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  mostrar() { this.ver.set(true); }
  ocultar() { this.ver.set(false); }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.aviso('Revisa los campos marcados en rojo.');
      return;
    }

    const v = this.form.getRawValue();
    this.enviando.set(true);

    this.svc.crearEstudiante({
      nombre: v.nombre.trim(),
      username: v.username.trim(),
      password: v.password,
    }).subscribe({
      next: e => {
        this.enviando.set(false);
        this.toast.exito(`Cuenta creada: ${e.nombre} (${e.username})`);
        this.form.reset();
        this.ver.set(false);
      },
      error: err => {
        this.enviando.set(false);
        if (err.status === 409) {
          this.toast.aviso('Ese nombre de usuario ya existe. Elige otro.');
        } else if (err.status === 400) {
          this.toast.error('Los datos no son válidos. Revisa el usuario y la contraseña.');
        }
      },
    });
  }
}