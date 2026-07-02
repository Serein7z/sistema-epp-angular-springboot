import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { RECURSOS } from '../../../core/models/recurso-config';
import { AuthService } from '../../../core/services/auth.service';
import { EppService } from '../../../core/services/epp.service';
import { ThemeService } from '../../../core/services/theme.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {
  recursos = RECURSOS;
  conteos: Record<string, number> = Object.fromEntries(RECURSOS.map(r => [r.path, 0]));
  sesion$;
  esAdmin = false;

  constructor(
    private auth: AuthService,
    private epp: EppService,
    private router: Router,
    private theme: ThemeService,
    private toast: ToastService
  ) {
    this.sesion$ = this.auth.sesionActual$;
  }

  get temaOscuro(): boolean {
    return this.theme.obtenerTema() === 'dark';
  }

  alternarTema(): void {
    this.theme.alternar();
  }

  ngOnInit(): void {
    this.esAdmin = this.auth.esAdmin();
    // Cada tarjeta del sidebar trae su propio conteo en vivo directo del backend.
    this.recursos.forEach(r => {
      this.epp.listar(r.path).subscribe({
        next: items => (this.conteos[r.path] = items.length),
        error: () => (this.conteos[r.path] = 0),
      });
    });
  }

  cerrarSesion(): void {
    const username = this.auth.sesionActual?.username;
    this.auth.logout();
    this.toast.info(`Hasta luego, ${username ?? 'usuario'}`);
    this.router.navigate(['/login']);
  }
}
