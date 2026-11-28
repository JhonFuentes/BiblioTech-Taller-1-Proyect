import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService, UserSession } from '../../services/auth.service';
import { PrestamoMovilService, PrestamoMovil } from '../../services/prestamo.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-prestamos-movil',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  templateUrl: './prestamos.page.html'
})
export class PrestamosPage implements OnInit {
  private auth = inject(AuthService);
  private prestamoService = inject(PrestamoMovilService);
  private router = inject(Router);
  theme = inject(ThemeService);

  usuario: UserSession | null = null;
  prestamos: PrestamoMovil[] = [];
  prestamosFiltrados: PrestamoMovil[] = [];
  filtroEstado: 'Todos' | 'Pendientes' | 'Devueltos' = 'Todos';
  cargando = false;
  prestamoSeleccionado: PrestamoMovil | null = null;

  ngOnInit() {
    this.auth.currentUser$.subscribe(u => {
      this.usuario = u;
      if (u && u.username) {
        this.cargarPrestamos();
      } else {
        this.prestamos = [];
        this.prestamosFiltrados = [];
        this.router.navigateByUrl('/login', { replaceUrl: true });
      }
    });
  }

  cargarPrestamos(event?: any) {
    if (!this.usuario?.username) {
      if (event) event.target.complete();
      return;
    }
    this.cargando = !event;
    const ciLector = this.usuario.cedula ? Number(this.usuario.cedula) : null;

    this.prestamoService.listarPorUsuario(this.usuario.username).subscribe({
      next: (data) => {
        this.prestamos = (data || []).filter(p => {
          if (p.estado !== 1) return false;
          if (ciLector !== null && !Number.isNaN(ciLector)) {
            return Number(p.ci) === ciLector;
          }
          return true;
        });
        this.aplicarFiltro();
        this.cargando = false;
        if (event) event.target.complete();
      },
      error: () => {
        this.cargando = false;
        if (event) event.target.complete();
      }
    });
  }

  refrescar(event: any) {
    this.cargarPrestamos(event);
  }

  tienePendientes(p: PrestamoMovil): boolean {
    return p.estado === 1 && !!p.detalles && p.detalles.some(d => d.estado === 1);
  }

  cambiarFiltro(f: 'Todos' | 'Pendientes' | 'Devueltos') {
    this.filtroEstado = f;
    this.aplicarFiltro();
  }

  aplicarFiltro() {
    if (this.filtroEstado === 'Pendientes') {
      this.prestamosFiltrados = this.prestamos.filter(p => this.tienePendientes(p));
    } else if (this.filtroEstado === 'Devueltos') {
      this.prestamosFiltrados = this.prestamos.filter(p => !this.tienePendientes(p));
    } else {
      this.prestamosFiltrados = [...this.prestamos];
    }
  }

  abrirDetalle(p: PrestamoMovil) {
    this.prestamoSeleccionado = p;
  }

  cerrarDetalle() {
    this.prestamoSeleccionado = null;
  }

  irAEjemplares() {
    this.router.navigateByUrl('/tabs/disponibilidad');
  }

  irAPerfil() {
    this.router.navigateByUrl('/tabs/perfil');
  }
}
