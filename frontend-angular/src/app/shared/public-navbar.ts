import { Component, ViewEncapsulation, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-public-navbar',
  imports: [RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.None,
  template: `
    <header class="navbar">
      <a class="logo" routerLink="/">
        <span class="logo-icon">N</span>
        <span>NanySmart</span>
      </a>

      <nav class="nav-links" aria-label="Navegación principal">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>
        <a routerLink="/nosotros" routerLinkActive="active">¿Qué es?</a>
        <a routerLink="/funciones" routerLinkActive="active">Funciones</a>
        <a routerLink="/como-funciona" routerLinkActive="active">Cómo funciona</a>
      </nav>

      <div class="nav-buttons">
        @if (auth.estaAutenticado()) {
          <a routerLink="/dashboard" class="btn btn-primary">
            Ir a mi panel ({{ auth.usuarioActual()?.nombre }})
          </a>
          <button type="button" class="btn btn-outline" (click)="auth.cerrarSesion('/')">
            Cerrar sesión
          </button>
        } @else {
          <a routerLink="/login" class="btn btn-outline">Iniciar sesión</a>
          <a routerLink="/registro" class="btn btn-primary">Crear cuenta</a>
        }
      </div>
    </header>
  `
})
export class PublicNavbar {
  protected readonly auth = inject(AuthService);
}
