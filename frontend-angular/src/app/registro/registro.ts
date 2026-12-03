import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-registro',
  styleUrl: './registro.css',
  templateUrl: './registro.html'
})
export class Registro {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  nombre = '';
  apellido = '';
  dni = '';
  correo = '';
  telefono = '';
  password = '';
  confirmPassword = '';

  mensaje = signal('');
  tipo = signal<'error' | 'success' | ''>('');
  cargando = signal(false);

  registrar(): void {
    if (this.cargando()) return;
    this.mensaje.set('');
    this.tipo.set('');

    const nombre = this.nombre.trim();
    const apellido = this.apellido.trim();
    const dni = this.dni.trim();
    const correo = this.correo.trim();
    const telefono = this.telefono.trim();
    const password = this.password;

    if (!/^\d{8}$/.test(dni)) {
      this.mostrarError('El DNI debe contener exactamente 8 números.');
      return;
    }

    if (!/^\d{9}$/.test(telefono)) {
      this.mostrarError('El teléfono debe contener 9 números.');
      return;
    }

    if (password.length < 6) {
      this.mostrarError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== this.confirmPassword) {
      this.mostrarError('Las contraseñas no coinciden.');
      return;
    }

    this.cargando.set(true);

    this.authService
      .registrar({ nombre, apellido, dni, correo, telefono, password })
      .subscribe({
        next: (data) => {
          this.cargando.set(false);
          this.mensaje.set(data.mensaje || 'Cuenta creada correctamente. Ingresando...');
          this.tipo.set('success');
          this.nombre = this.apellido = this.dni = this.correo = '';
          this.telefono = this.password = this.confirmPassword = '';
          setTimeout(() => this.router.navigate(['/dashboard']), 700);
        },
        error: (err: HttpErrorResponse) => {
          this.cargando.set(false);
          if (err.status === 0) {
            this.mostrarError('No se pudo conectar con el backend. Asegúrate de que esté iniciado.');
          } else {
            this.mostrarError(err.error?.error || 'Error al crear la cuenta.');
          }
        }
      });
  }

  private mostrarError(texto: string): void {
    this.mensaje.set(texto);
    this.tipo.set('error');
  }
}
