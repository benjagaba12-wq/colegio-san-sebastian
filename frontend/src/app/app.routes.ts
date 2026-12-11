import { Routes } from '@angular/router';
import { authGuard, profesorGuard } from './guards';
import { EstudianteFormComponent } from './estudiante-form.component';
import { EstudianteListComponent } from './estudiante-list.component';
import { LoginComponent } from './login.component';
import { PracticaFormComponent } from './practica-form.component';
import { PracticaListComponent } from './practica-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'practicas', component: PracticaListComponent, canActivate: [authGuard] },
  { path: 'practicas/nueva', component: PracticaFormComponent, canActivate: [authGuard] },
  { path: 'practicas/:id/editar', component: PracticaFormComponent, canActivate: [authGuard, profesorGuard] },
  { path: 'estudiantes', component: EstudianteListComponent, canActivate: [authGuard, profesorGuard] },
  { path: 'estudiantes/nuevo', component: EstudianteFormComponent, canActivate: [authGuard, profesorGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'practicas' },
  { path: '**', redirectTo: 'practicas' },
];