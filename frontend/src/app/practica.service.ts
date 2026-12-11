import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EstudianteResumen, Practica } from './models';

@Injectable({ providedIn: 'root' })
export class PracticaService {
  private http = inject(HttpClient);
  private url = '/api/practicas';

  listar(): Observable<Practica[]> {
    return this.http.get<Practica[]>(this.url);
  }
  obtener(id: number): Observable<Practica> {
    return this.http.get<Practica>(`${this.url}/${id}`);
  }
  crear(p: Practica): Observable<Practica> {
    return this.http.post<Practica>(this.url, p);
  }
  actualizar(id: number, p: Practica): Observable<Practica> {
    return this.http.put<Practica>(`${this.url}/${id}`, p);
  }
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  estudiantes(): Observable<EstudianteResumen[]> {
    return this.http.get<EstudianteResumen[]>('/api/estudiantes');
  }
  crearEstudiante(e: { username: string; nombre: string; password: string }): Observable<EstudianteResumen> {
    return this.http.post<EstudianteResumen>('/api/estudiantes', e);
  }
  cambiarPassword(username: string, password: string): Observable<void> {
    return this.http.put<void>(`/api/estudiantes/${encodeURIComponent(username)}/password`, { password });
  }
  eliminarEstudiante(username: string): Observable<void> {
    return this.http.delete<void>(`/api/estudiantes/${encodeURIComponent(username)}`);
  }
}