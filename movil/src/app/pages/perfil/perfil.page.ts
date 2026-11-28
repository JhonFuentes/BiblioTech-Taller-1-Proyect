import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService, UserSession } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-perfil-movil',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './perfil.page.html'
})
export class PerfilPage implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  theme = inject(ThemeService);

  usuario: UserSession | null = null;
  showConfirmLogout = false;
  subiendoFoto = false;
  showAvisoModal = false;
  avisoMensaje = '';

  ngOnInit() {
    this.auth.currentUser$.subscribe(u => {
      this.usuario = u;
      if (!u) {
        this.showConfirmLogout = false;
        this.router.navigateByUrl('/login', { replaceUrl: true });
      }
    });
  }

  getFoto(foto?: string): string {
    return this.auth.getFotoUrl(foto);
  }

  triggerFileInput() {
    const el = document.getElementById('movilFotoInput') as HTMLInputElement | null;
    if (el) el.click();
  }

  onFotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.usuario?.username) return;

    this.subiendoFoto = true;
    this.auth.uploadFotoPerfil(file, this.usuario.username).subscribe({
      next: () => {
        this.subiendoFoto = false;
        this.avisoMensaje = 'La imagen de perfil se actualizó correctamente.';
        this.showAvisoModal = true;
      },
      error: (err) => {
        this.subiendoFoto = false;
        this.avisoMensaje = err?.error?.message || 'No se pudo actualizar la imagen de perfil.';
        this.showAvisoModal = true;
      }
    });
  }

  abrirModalLogout() {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.showConfirmLogout = true;
  }

  confirmarLogout() {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.showConfirmLogout = false;
    this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
