import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { RECURSOS } from '../../../core/models/recurso-config';
import { AuthService } from '../../../core/services/auth.service';
import { EppService } from '../../../core/services/epp.service';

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

  constructor(private auth: AuthService, private epp: EppService, private router: Router) {
    this.sesion$ = this.auth.sesionActual$;
  }

  ngOnInit(): void {
    // Cada tarjeta del sidebar trae su propio conteo en vivo directo del backend.
    this.recursos.forEach(r => {
      this.epp.listar(r.path).subscribe({
        next: items => (this.conteos[r.path] = items.length),
        error: () => (this.conteos[r.path] = 0),
      });
    });
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
