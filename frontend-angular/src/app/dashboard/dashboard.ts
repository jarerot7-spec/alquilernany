import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  inject
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AlquilerApiService } from '../core/services/alquiler-api.service';
import { mountDashboard } from './dashboard-engine';

@Component({
  encapsulation: ViewEncapsulation.None,
  imports: [RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html'
})
export class Dashboard implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly auth = inject(AuthService);
  private readonly api = inject(AlquilerApiService);
  private cleanup?: () => void;

  ngAfterViewInit(): void {
    this.cleanup = mountDashboard({
      root: this.elementRef.nativeElement,
      auth: this.auth,
      api: this.api
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
