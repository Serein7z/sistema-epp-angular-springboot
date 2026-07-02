import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  cargando = false;
  errorLogin = '';

  form;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  entrarComo(usuario: 'admin' | 'user'): void {
    this.form.setValue({ username: usuario, password: '1234' });
    this.enviar();
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.errorLogin = '';
    const { username, password } = this.form.value;

    this.auth.login(username!, password!).subscribe({
      next: () => {
        this.cargando = false;
        this.toast.exito(`Bienvenido, ${username}`);
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.cargando = false;
        this.errorLogin = 'Usuario o contraseña incorrectos';
      },
    });
  }
}
