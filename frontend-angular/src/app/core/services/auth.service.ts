import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../../api';
import { AuthResponse, RegistroPayload, UsuarioSesion } from '../models/alquiler.models';

const TOKEN_KEYS = ['nanysmart_token', 'alquismart_token'] as const;
const USER_KEYS = ['nanysmart_usuario_actual', 'alquismart_usuario_actual'] as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly usuarioSignal = signal<UsuarioSesion | null>(this.leerUsuarioAlmacenado());
  private readonly tokenSignal = signal<string | null>(this.leerTokenAlmacenado());

  readonly usuarioActual = this.usuarioSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly estaAutenticado = computed(() => Boolean(this.usuarioSignal() && this.tokenSignal()));

  login(correo: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/api/auth/login`, {
        correo: correo.trim(),
        password
      })
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  registrar(payload: RegistroPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/api/auth/register`, payload)
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  guardarSesion(respuesta: AuthResponse): void {
    const usuario: UsuarioSesion = {
      ...respuesta.usuario,
      roles: respuesta.usuario.roles ?? ['PROPIETARIO', 'INQUILINO']
    };

    if (respuesta.token) {
      TOKEN_KEYS.forEach((key) => localStorage.setItem(key, respuesta.token));
      this.tokenSignal.set(respuesta.token);
    }

    const serializado = JSON.stringify(usuario);
    USER_KEYS.forEach((key) => localStorage.setItem(key, serializado));
    this.usuarioSignal.set(usuario);
  }

  cerrarSesion(rutaDestino: string = '/'): void {
    this.limpiarAlmacenamientoSesion();
    this.router.navigate([rutaDestino]);
  }

  manejarSesionExpirada(): void {
    this.limpiarAlmacenamientoSesion();
    this.router.navigate(['/login']);
  }

  obtenerToken(): string | null {
    return this.tokenSignal() ?? this.leerTokenAlmacenado();
  }

  private limpiarAlmacenamientoSesion(): void {
    TOKEN_KEYS.forEach((key) => localStorage.removeItem(key));
    USER_KEYS.forEach((key) => localStorage.removeItem(key));
    this.tokenSignal.set(null);
    this.usuarioSignal.set(null);
  }

  private leerTokenAlmacenado(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('nanysmart_token') || localStorage.getItem('alquismart_token');
  }

  private leerUsuarioAlmacenado(): UsuarioSesion | null {
    if (typeof localStorage === 'undefined') return null;
    const raw =
      localStorage.getItem('nanysmart_usuario_actual') ||
      localStorage.getItem('alquismart_usuario_actual');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioSesion;
    } catch {
      return null;
    }
  }
}
