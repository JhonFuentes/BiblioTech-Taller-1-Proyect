import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-movil',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './login.page.html'
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  theme = inject(ThemeService);

  login = '';
  password = '';
  cargando = false;

  showModal = false;
  modalMensaje = '';

  showServerModal = false;
  serverUrlInput = environment.baseUrl;

  abrirConfigServidor() {
    this.serverUrlInput = environment.baseUrl;
    this.showServerModal = true;
  }

  guardarConfigServidor() {
    let url = (this.serverUrlInput || '').trim().replace(/\/+$/, '');
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'http://' + url;
    }
    if (url) {
      localStorage.setItem('bibliotech_server_url', url);
    }
    this.showServerModal = false;
  }

  restaurarServidorPorDefecto() {
    localStorage.removeItem('bibliotech_server_url');
    this.serverUrlInput = environment.defaultBaseUrl;
    this.showServerModal = false;
  }

  ingresar() {
    if (!this.login.trim()) {
      this.mostrarAviso('Por favor ingrese su nombre de usuario.');
      return;
    }
    if (!this.password.trim()) {
      this.mostrarAviso('Por favor ingrese su contraseña.');
      return;
    }

    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.cargando = true;
    this.auth.login(this.login.trim(), this.password.trim()).subscribe({
      next: (res) => {
        this.cargando = false;
        if (res && res.success) {
          this.router.navigateByUrl('/tabs/prestamos', { replaceUrl: true });
        } else {
          this.mostrarAviso(res?.message || 'Credenciales incorrectas.');
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mostrarAviso(err?.error?.message || `No se pudo conectar al servidor (${environment.baseUrl}) o credenciales incorrectas.`);
      }
    });
  }

  mostrarAviso(msg: string) {
    this.modalMensaje = msg;
    this.showModal = true;
  }
}
