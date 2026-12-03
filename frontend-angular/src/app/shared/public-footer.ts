import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-public-footer',
  imports: [RouterLink],
  encapsulation: ViewEncapsulation.None,
  template: `
    <footer class="footer">
      <a class="footer-logo" routerLink="/">
        <span class="logo-icon">N</span>
        <strong>NanySmart</strong>
      </a>
      <p>Gestión inteligente para acuerdos, simulaciones y contratos de alquiler.</p>
      <span class="copyright">© 2026 NanySmart. Todos los derechos reservados.</span>
    </footer>
  `
})
export class PublicFooter {}
