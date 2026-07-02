import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Toast {
  id: number;
  mensaje: string;
  tipo: 'exito' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private contador = 0;
  private toasts$ = new BehaviorSubject<Toast[]>([]);
  toastsActuales$ = this.toasts$.asObservable();

  private mostrar(mensaje: string, tipo: Toast['tipo']): void {
    const id = ++this.contador;
    const actuales = this.toasts$.value;
    this.toasts$.next([...actuales, { id, mensaje, tipo }]);
    setTimeout(() => this.cerrar(id), 3500);
  }

  exito(mensaje: string): void {
    this.mostrar(mensaje, 'exito');
  }

  error(mensaje: string): void {
    this.mostrar(mensaje, 'error');
  }

  info(mensaje: string): void {
    this.mostrar(mensaje, 'info');
  }

  cerrar(id: number): void {
    this.toasts$.next(this.toasts$.value.filter(t => t.id !== id));
  }
}
