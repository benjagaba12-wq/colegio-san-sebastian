import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from './auth.service';
import { Practica } from './models';
import { PracticaService } from './practica.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-practica-list',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="toolbar">
      <div>
        <h2>{{ auth.esProfesor() ? 'Todas las prácticas' : 'Mis prácticas' }}</h2>
        @if (!cargando()) {
          <p class="muted">
            {{ practicas().length }} {{ practicas().length === 1 ? 'registro' : 'registros' }}
          </p>
        }
      </div>
      <a routerLink="/practicas/nueva" class="btn">+ Agregar práctica</a>
    </div>

    @if (cargando()) {
      <div class="loading"><span class="spinner"></span> Cargando prácticas...</div>
    } @else if (practicas().length === 0) {
      <div class="card empty">
        <h3>Aún no hay prácticas registradas</h3>
        <p class="muted">Presiona "+ Agregar práctica" para crear la primera.</p>
      </div>
    }

    @for (p of practicas(); track p.id) {
      <article class="card practica">
        <div class="practica-head">
          <div class="avatar">{{ iniciales(p.estudianteNombre) }}</div>
          <div class="practica-title">
            <h3>{{ p.estudianteNombre }}</h3>
            <p class="muted">{{ p.empresaNombre }}</p>
          </div>
          <span class="chip">
            {{ p.fechaInicio | date: 'dd/MM/yyyy' }} → {{ p.fechaTermino | date: 'dd/MM/yyyy' }}
          </span>
        </div>

        <div class="grid">
          <section class="info-block">
            <h4>Estudiante</h4>
            <p>{{ p.estudianteNombre }}</p>
            <p>{{ p.estudianteCarrera }}</p>
            @if (p.estudianteOtrosDatos) { <p>{{ p.estudianteOtrosDatos }}</p> }
          </section>
          <section class="info-block">
            <h4>Empresa</h4>
            <p>{{ p.empresaNombre }}</p>
            <p>{{ p.empresaDireccion }}</p>
            <p>{{ p.empresaTelefono }}</p>
            @if (p.empresaOtrosDetalles) { <p>{{ p.empresaOtrosDetalles }}</p> }
          </section>
          <section class="info-block">
            <h4>Jefe directo</h4>
            <p>{{ p.jefeNombre }}</p>
            <p>{{ p.jefeContacto }}</p>
          </section>
          <section class="info-block">
            <h4>Profesor supervisor</h4>
            <p>{{ p.profesorNombre }}</p>
            <p>{{ p.profesorContacto }}</p>
          </section>
        </div>

        <section class="info-block wide">
          <h4>Actividades</h4>
          <p>{{ p.descripcionActividades }}</p>
        </section>

        @if (auth.esProfesor()) {
          <div class="actions">
            <a class="btn secondary" [routerLink]="['/practicas', p.id, 'editar']">Editar</a>
            <button class="btn danger" (click)="pedirEliminar(p)">Eliminar</button>
          </div>
        }
      </article>
    }

    @if (porEliminar(); as p) {
      <div class="overlay" (click)="cancelar()">
        <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <h3>Eliminar práctica</h3>
          <p>
            ¿Seguro que quieres eliminar la práctica de <b>{{ p.estudianteNombre }}</b>
            en <b>{{ p.empresaNombre }}</b>? Esta acción no se puede deshacer.
          </p>
          <div class="actions end">
            <button class="btn secondary" (click)="cancelar()">Cancelar</button>
            <button class="btn danger" (click)="confirmarEliminar()" [disabled]="eliminando()">
              {{ eliminando() ? 'Eliminando...' : 'Sí, eliminar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class PracticaListComponent implements OnInit {
  auth = inject(AuthService);
  private svc = inject(PracticaService);
  private toast = inject(ToastService);

  practicas = signal<Practica[]>([]);
  cargando = signal(true);
  porEliminar = signal<Practica | null>(null);
  eliminando = signal(false);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.svc.listar().subscribe({
      next: data => {
        this.practicas.set(data);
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

  pedirEliminar(p: Practica) {
    this.porEliminar.set(p);
  }

  @HostListener('document:keydown.escape')
  cancelar() {
    this.porEliminar.set(null);
  }

  confirmarEliminar() {
    const p = this.porEliminar();
    if (!p) return;
    this.eliminando.set(true);
    this.svc.eliminar(p.id!).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.porEliminar.set(null);
        this.toast.exito('Práctica eliminada correctamente.');
        this.cargar();
      },
      error: () => {
        this.eliminando.set(false);
        this.porEliminar.set(null);
        this.cargar();
      },
    });
  }
}