import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrl: './toast.scss',
})
export class ToastContainer {
  toasts$;

  constructor(private toast: ToastService) {
    this.toasts$ = this.toast.toastsActuales$;
  }

  cerrar(id: number): void {
    this.toast.cerrar(id);
  }
}
