import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';
import { Nosotros } from './nosotros/nosotros';
import { Funciones } from './funciones/funciones';
import { ComoFunciona } from './como-funciona/como-funciona';
import { Login } from './login/login';
import { Registro } from './registro/registro';
import { Dashboard } from './dashboard/dashboard';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: Inicio, title: 'NanySmart | Gestión Inteligente de Alquileres' },
  { path: 'nosotros', component: Nosotros, title: '¿Qué es NanySmart?' },
  { path: 'funciones', component: Funciones, title: 'Funciones | NanySmart' },
  { path: 'como-funciona', component: ComoFunciona, title: 'Cómo funciona | NanySmart' },
  { path: 'login', component: Login, canActivate: [guestGuard], title: 'Iniciar sesión | NanySmart' },
  { path: 'registro', component: Registro, canActivate: [guestGuard], title: 'Crear cuenta | NanySmart' },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard], title: 'Dashboard | NanySmart' },
  { path: '**', redirectTo: '' }
];
