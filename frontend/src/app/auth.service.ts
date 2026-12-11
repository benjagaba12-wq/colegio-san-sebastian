import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Usuario } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private _token = signal<string | null>(sessionStorage.getItem('token'));
  private _user = signal<Usuario | null>(JSON.parse(sessionStorage.getItem('user') ?? 'null'));

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly esProfesor = computed(() => this._user()?.rol === 'PROFESOR');

  login(username: string, password: string): Observable<Usuario> {
    const token = btoa(`${username}:${password}`);
    return this.http
      .get<Usuario>('/api/auth/me', { headers: { Authorization: `Basic ${token}` } })
      .pipe(
        tap(user => {
          sessionStorage.setItem('token', token);
          sessionStorage.setItem('user', JSON.stringify(user));
          this._token.set(token);
          this._user.set(user);
        })
      );
  }

  logout(): void {
    sessionStorage.clear();
    this._token.set(null);
    this._user.set(null);
  }
}