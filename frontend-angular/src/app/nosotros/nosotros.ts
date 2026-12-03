import { Component, ViewEncapsulation } from '@angular/core';
import { PublicNavbar } from '../shared/public-navbar';
import { PublicFooter } from '../shared/public-footer';

@Component({
  selector: 'app-nosotros',
  imports: [PublicNavbar, PublicFooter],
  templateUrl: './nosotros.html',
  styleUrl: '../publico.css',
  encapsulation: ViewEncapsulation.None
})
export class Nosotros {}
