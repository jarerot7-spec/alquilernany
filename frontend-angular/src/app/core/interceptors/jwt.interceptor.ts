import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.obtenerToken();
  const esEndpointAuth = req.url.includes('/api/auth/');

  const peticionAutenticada =
    token && !esEndpointAuth
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

  return next(peticionAutenticada).pipe(
    catchError((error: unknown) => {
      if (
        !esEndpointAuth &&
        error instanceof HttpErrorResponse &&
        error.status === 401
      ) {
        authService.manejarSesionExpirada();
      }
      return throwError(() => error);
    })
  );
};
