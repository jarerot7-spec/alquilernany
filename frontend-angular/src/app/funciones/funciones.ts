import { Component, ViewEncapsulation } from '@angular/core';
import { PublicNavbar } from '../shared/public-navbar';
import { PublicFooter } from '../shared/public-footer';

@Component({
  selector: 'app-funciones',
  imports: [PublicNavbar, PublicFooter],
  templateUrl: './funciones.html',
  styleUrl: '../publico.css',
  encapsulation: ViewEncapsulation.None
})
export class Funciones {}
