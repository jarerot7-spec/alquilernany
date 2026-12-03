import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html'
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  correo = '';
  password = '';
  mensaje = signal('');
  tipo = signal<'error' | 'success' | ''>('');
  cargando = signal(false);

  iniciarSesion(): void {
    if (this.cargando()) return;
    this.mensaje.set('');
    this.tipo.set('');
    this.cargando.set(true);

    this.authService.login(this.correo, this.password).subscribe({
      next: (data) => {
        this.cargando.set(false);
        this.mensaje.set(data.mensaje || 'Inicio de sesión correcto.');
        this.tipo.set('success');
        setTimeout(() => this.router.navigate(['/dashboard']), 500);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        if (err.status === 0) {
          this.mensaje.set('No se pudo conectar con el backend. Asegúrate de que esté iniciado.');
        } else {
          this.mensaje.set(err.error?.error || 'Correo o contraseña incorrectos.');
        }
        this.tipo.set('error');
      }
    });
  }
}
