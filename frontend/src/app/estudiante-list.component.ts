import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EstudianteResumen } from './models';
import { PracticaService } from './practica.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-estudiante-list',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <div class="toolbar">
      <div>
        <h2>Estudiantes</h2>
        @if (!cargando()) {
          <p class="muted">
            {{ estudiantes().length }} {{ estudiantes().length === 1 ? 'cuenta' : 'cuentas' }}
          </p>
        }
      </div>
      <a routerLink="/estudiantes/nuevo" class="btn">+ Agregar estudiante</a>
    </div>

    @if (cargando()) {
      <div class="loading"><span class="spinner"></span> Cargando estudiantes...</div>
    } @else if (estudiantes().length === 0) {
      <div class="card empty">
        <h3>Aún no hay estudiantes</h3>
        <p class="muted">Presiona "+ Agregar estudiante" para crear la primera cuenta.</p>
      </div>
    }

    @for (e of estudiantes(); track e.username) {
      <article class="card row-card">
        <div class="avatar">{{ iniciales(e.nombre) }}</div>
        <div class="info">
          <h3>{{ e.nombre }}</h3>
          <p class="muted">{{ e.username }}</p>
        </div>
        <span class="chip">
          {{ e.practicas ?? 0 }} {{ e.practicas === 1 ? 'práctica' : 'prácticas' }}
        </span>
        <div class="actions">
          <button class="btn secondary small" (click)="abrirRestablecer(e)">Restablecer contraseña</button>
          <button class="btn danger small" (click)="abrirEliminar(e)">Eliminar</button>
        </div>
      </article>
    }

    @if (aRestablecer(); as e) {
      <div class="overlay" (click)="cerrar()">
        <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <h3>Restablecer contraseña</h3>
          <p class="muted">
            Nueva contraseña para <b>{{ e.nombre }}</b> ({{ e.username }}). La anterior dejará de
            funcionar y, si tiene una sesión abierta, se cerrará.
          </p>
          <form (ngSubmit)="guardarClave()">
            <div class="field">
              <label for="nueva-clave">Nueva contraseña</label>
              <div class="password-field">
                <input id="nueva-clave" name="nuevaClave" [type]="ver() ? 'text' : 'password'"
                       [(ngModel)]="nuevaClave" autocomplete="new-password"
                       placeholder="Mínimo 6 caracteres" />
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
            <div class="actions end">
              <button type="button" class="btn secondary" (click)="cerrar()">Cancelar</button>
              <button type="submit" class="btn" [disabled]="guardando()">
                {{ guardando() ? 'Guardando...' : 'Guardar contraseña' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (aEliminar(); as e) {
      <div class="overlay" (click)="cerrar()">
        <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <h3>Eliminar estudiante</h3>
          <p>
            ¿Seguro que quieres eliminar la cuenta de <b>{{ e.nombre }}</b> ({{ e.username }})?
          </p>
          <p class="warning-box">
            @if ((e.practicas ?? 0) > 0) {
              Se eliminarán también sus {{ e.practicas }}
              {{ e.practicas === 1 ? 'práctica' : 'prácticas' }} y todo su contenido.
            } @else {
              Este estudiante no tiene prácticas registradas.
            }
            Esta acción no se puede deshacer.
          </p>
          <div class="actions end">
            <button class="btn secondary" (click)="cerrar()">Cancelar</button>
            <button class="btn danger" (click)="confirmarEliminar()" [disabled]="guardando()">
              {{ guardando() ? 'Eliminando...' : 'Sí, eliminar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class EstudianteListComponent implements OnInit {
  private svc = inject(PracticaService);
  private toast = inject(ToastService);

  estudiantes = signal<EstudianteResumen[]>([]);
  cargando = signal(true);
  aRestablecer = signal<EstudianteResumen | null>(null);
  aEliminar = signal<EstudianteResumen | null>(null);
  guardando = signal(false);
  ver = signal(false);
  nuevaClave = '';

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.svc.estudiantes().subscribe({
      next: data => {
        this.estudiantes.set(data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  iniciales(nombre: string): string {
    return nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(parte => parte[0])
      .join('')
      .toUpperCase();
  }

  mostrar() { this.ver.set(true); }
  ocultar() { this.ver.set(false); }

  abrirRestablecer(e: EstudianteResumen) {
    this.nuevaClave = '';
    this.ver.set(false);
    this.aRestablecer.set(e);
  }

  abrirEliminar(e: EstudianteResumen) {
    this.aEliminar.set(e);
  }

  @HostListener('document:keydown.escape')
  cerrar() {
    this.aRestablecer.set(null);
    this.aEliminar.set(null);
    this.nuevaClave = '';
    this.ver.set(false);
  }

  guardarClave() {
    const e = this.aRestablecer();
    if (!e) return;
    if (this.nuevaClave.length < 6) {
      this.toast.aviso('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    this.guardando.set(true);
    this.svc.cambiarPassword(e.username, this.nuevaClave).subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.toast.exito(`Contraseña de ${e.nombre} actualizada.`);
      },
      error: err => {
        this.guardando.set(false);
        if (err.status === 404) {
          this.toast.error('Ese estudiante ya no existe.');
          this.cerrar();
          this.cargar();
        } else if (err.status === 400) {
          this.toast.error('La contraseña no es válida (mínimo 6 caracteres).');
        }
      },
    });
  }

  confirmarEliminar() {
    const e = this.aEliminar();
    if (!e) return;
    this.guardando.set(true);
    this.svc.eliminarEstudiante(e.username).subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.toast.exito(`Cuenta de ${e.nombre} eliminada.`);
        this.cargar();
      },
      error: () => {
        this.guardando.set(false);
        this.cerrar();
        this.cargar();
      },
    });
  }
}