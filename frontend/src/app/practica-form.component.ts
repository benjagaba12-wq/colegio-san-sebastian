import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';
import { EstudianteResumen } from './models';
import { PracticaService } from './practica.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-practica-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="toolbar">
      <div>
        <h2>{{ id ? 'Editar práctica' : 'Agregar práctica' }}</h2>
        <p class="muted">Los campos con <span class="req">*</span> son obligatorios.</p>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="guardar()">

      <section class="form-section">
        <h3>Datos del estudiante</h3>
        <div class="fields">
          @if (auth.esProfesor()) {
            <label class="full">Estudiante <span class="req">*</span>
              <select formControlName="estudianteUsername" (change)="alElegirEstudiante()">
                <option value="">-- Selecciona --</option>
                @for (e of estudiantes(); track e.username) {
                  <option [value]="e.username">{{ e.nombre }}</option>
                }
              </select>
            </label>
          }
          <label>Nombre completo <span class="req">*</span>
            <input formControlName="estudianteNombre" />
          </label>
          <label>Carrera <span class="req">*</span>
            <input formControlName="estudianteCarrera" />
          </label>
          <label class="full">Otros datos personales
            <input formControlName="estudianteOtrosDatos" />
          </label>
        </div>
      </section>

      <section class="form-section">
        <h3>Detalles de la práctica</h3>
        <div class="fields">
          <label>Fecha de inicio <span class="req">*</span>
            <input type="date" formControlName="fechaInicio" />
          </label>
          <label>Fecha de término <span class="req">*</span>
            <input type="date" formControlName="fechaTermino" />
          </label>
          <label class="full">Descripción de las actividades <span class="req">*</span>
            <textarea rows="4" formControlName="descripcionActividades"></textarea>
          </label>
        </div>
      </section>

      <section class="form-section">
        <h3>Empresa</h3>
        <div class="fields">
          <label>Nombre <span class="req">*</span>
            <input formControlName="empresaNombre" />
          </label>
          <label>Teléfono <span class="req">*</span>
            <input formControlName="empresaTelefono" />
          </label>
          <label class="full">Dirección <span class="req">*</span>
            <input formControlName="empresaDireccion" />
          </label>
          <label class="full">Otros detalles
            <input formControlName="empresaOtrosDetalles" />
          </label>
        </div>
      </section>

      <section class="form-section">
        <h3>Jefe directo</h3>
        <div class="fields">
          <label>Nombre <span class="req">*</span>
            <input formControlName="jefeNombre" />
          </label>
          <label>Contacto <span class="req">*</span>
            <input formControlName="jefeContacto" />
          </label>
        </div>
      </section>

      <section class="form-section">
        <h3>Profesor supervisor</h3>
        <div class="fields">
          <label>Nombre <span class="req">*</span>
            <input formControlName="profesorNombre" />
          </label>
          <label>Contacto <span class="req">*</span>
            <input formControlName="profesorContacto" />
          </label>
        </div>
      </section>

      <div class="actions end">
        <a class="btn secondary" routerLink="/practicas">Cancelar</a>
        <button class="btn" type="submit" [disabled]="enviando()">
          {{ enviando() ? 'Guardando...' : 'Guardar práctica' }}
        </button>
      </div>
    </form>
  `,
})
export class PracticaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(PracticaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  id: number | null = null;
  estudiantes = signal<EstudianteResumen[]>([]);
  enviando = signal(false);

  form = this.fb.nonNullable.group({
    estudianteUsername: [''],
    estudianteNombre: ['', Validators.required],
    estudianteCarrera: ['', Validators.required],
    estudianteOtrosDatos: [''],
    fechaInicio: ['', Validators.required],
    fechaTermino: ['', Validators.required],
    descripcionActividades: ['', Validators.required],
    empresaNombre: ['', Validators.required],
    empresaDireccion: ['', Validators.required],
    empresaTelefono: ['', Validators.required],
    empresaOtrosDetalles: [''],
    jefeNombre: ['', Validators.required],
    jefeContacto: ['', Validators.required],
    profesorNombre: ['', Validators.required],
    profesorContacto: ['', Validators.required],
  });

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.id = idParam ? Number(idParam) : null;

    if (this.auth.esProfesor()) {
      this.form.controls.estudianteUsername.addValidators(Validators.required);
      this.svc.estudiantes().subscribe(list => this.estudiantes.set(list));
    } else {
      // El estudiante se registra a sí mismo
      this.form.patchValue({ estudianteNombre: this.auth.user()?.nombre ?? '' });
    }

    if (this.id) {
      this.svc.obtener(this.id).subscribe(p => this.form.patchValue(p));
    }
  }

  alElegirEstudiante() {
    const username = this.form.controls.estudianteUsername.value;
    const e = this.estudiantes().find(x => x.username === username);
    if (e) this.form.patchValue({ estudianteNombre: e.nombre });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.aviso('Completa los campos obligatorios marcados en rojo.');
      return;
    }
    const v = this.form.getRawValue();
    if (v.fechaTermino < v.fechaInicio) {
      this.toast.aviso('La fecha de término no puede ser anterior a la de inicio.');
      return;
    }

    this.enviando.set(true);
    const req = this.id ? this.svc.actualizar(this.id, v) : this.svc.crear(v);
    req.subscribe({
      next: () => {
        this.toast.exito(this.id ? 'Práctica actualizada correctamente.' : 'Práctica registrada correctamente.');
        this.router.navigate(['/practicas']);
      },
      error: err => {
        this.enviando.set(false);
        if (err.status === 400) {
          this.toast.error('Los datos enviados no son válidos. Revísalos e inténtalo de nuevo.');
        }
      },
    });
  }
}