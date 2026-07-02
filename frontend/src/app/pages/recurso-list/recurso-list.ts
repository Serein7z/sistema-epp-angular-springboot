import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { obtenerRecurso, RecursoConfig } from '../../core/models/recurso-config';
import { EppItem } from '../../core/models/epp-item.model';
import { EppService } from '../../core/services/epp.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { Loader } from '../../shared/components/loader/loader';
import { RecursoForm } from '../recurso-form/recurso-form';
import { EstadoClasePipe } from '../../shared/pipes/estado-clase.pipe';
import { CapitalizarPipe } from '../../shared/pipes/capitalizar.pipe';
import { BuscarPipe } from '../../shared/pipes/buscar.pipe';

@Component({
  selector: 'app-recurso-list',
  standalone: true,
  imports: [CommonModule, FormsModule, Loader, RecursoForm, EstadoClasePipe, CapitalizarPipe, BuscarPipe],
  templateUrl: './recurso-list.html',
  styleUrl: './recurso-list.scss',
})
export class RecursoList implements OnInit {
  config!: RecursoConfig;
  items: EppItem[] = [];
  cargando = true;
  termino = '';

  panelAbierto = false;
  itemEditando: EppItem | null = null;
  itemAEliminar: EppItem | null = null;

  esAdmin = false;

  constructor(
    private route: ActivatedRoute,
    private epp: EppService,
    private toast: ToastService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.esAdmin = this.auth.esAdmin();
    // La ruta trae el tipo de recurso como parámetro (:tipo); al cambiar de módulo
    // en el sidebar, este mismo componente se reutiliza y vuelve a cargar.
    this.route.paramMap.subscribe(params => {
      const tipo = params.get('tipo')!;
      const config = obtenerRecurso(tipo);
      if (!config) return;
      this.config = config;
      this.termino = '';
      this.cargarLista();
    });
  }

  get clavesBusqueda(): string[] {
    return ['estado', 'observacion', ...this.config.campos.map(c => c.key)];
  }

  cargarLista(): void {
    this.cargando = true;
    this.epp.listar(this.config.path).subscribe({
      next: items => {
        this.items = items;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.toast.error('No se pudo conectar con el backend');
      },
    });
  }

  abrirNuevo(): void {
    this.itemEditando = null;
    this.panelAbierto = true;
  }

  abrirEdicion(item: EppItem): void {
    this.itemEditando = item;
    this.panelAbierto = true;
  }

  onGuardado(item: EppItem): void {
    this.panelAbierto = false;
    this.cargarLista();
  }

  onCerradoPanel(): void {
    this.panelAbierto = false;
  }

  pedirConfirmacion(item: EppItem): void {
    this.itemAEliminar = item;
  }

  cancelarEliminacion(): void {
    this.itemAEliminar = null;
  }

  confirmarEliminacion(): void {
    if (!this.itemAEliminar?.id) return;
    const id = this.itemAEliminar.id;
    this.epp.eliminar(this.config.path, id).subscribe({
      next: () => {
        this.items = this.items.filter(i => i.id !== id);
        this.toast.exito(`${this.config.singular} eliminado`);
        this.itemAEliminar = null;
      },
      error: () => {
        this.toast.error('No se pudo eliminar el registro');
        this.itemAEliminar = null;
      },
    });
  }
}
