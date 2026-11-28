import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CatalogoMovilService, TextoMovil, EjemplarMovil } from '../../services/catalogo.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-disponibilidad-movil',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './disponibilidad.page.html'
})
export class DisponibilidadPage implements OnInit {
  private catalogoService = inject(CatalogoMovilService);
  theme = inject(ThemeService);

  textos: TextoMovil[] = [];
  textosFiltrados: TextoMovil[] = [];
  filtro = '';
  cargando = false;

  textoSeleccionado: TextoMovil | null = null;
  ejemplares: EjemplarMovil[] = [];

  ngOnInit() {
    this.cargando = true;
    this.catalogoService.listarTextos().subscribe({
      next: (data) => {
        this.textos = (data || []).filter(t => t.estado === 1);
        this.filtrar();
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
      }
    });
  }

  filtrar() {
    if (!this.filtro.trim()) {
      this.textosFiltrados = [...this.textos];
      return;
    }
    const q = this.filtro.toLowerCase().trim();
    this.textosFiltrados = this.textos.filter(t =>
      t.titulo.toLowerCase().includes(q) ||
      (t.autoresNombres && t.autoresNombres.some(a => a.toLowerCase().includes(q)))
    );
  }

  verEjemplares(t: TextoMovil) {
    this.textoSeleccionado = t;
    this.ejemplares = [];
    this.catalogoService.listarEjemplaresPorTexto(t.codt).subscribe(d => this.ejemplares = d || []);
  }

  cerrarModal() {
    this.textoSeleccionado = null;
  }
}
