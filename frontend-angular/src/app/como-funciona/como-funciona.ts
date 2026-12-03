import { Component, ViewEncapsulation, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicNavbar } from '../shared/public-navbar';
import { PublicFooter } from '../shared/public-footer';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-como-funciona',
  imports: [RouterLink, PublicNavbar, PublicFooter],
  templateUrl: './como-funciona.html',
  styleUrl: '../publico.css',
  encapsulation: ViewEncapsulation.None
})
export class ComoFunciona {
  protected readonly auth = inject(AuthService);
}
