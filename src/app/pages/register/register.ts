import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

/**
 * Page d'inscription (création de compte) — page unique, URL : /register
 *
 * Après inscription réussie, navigation programmatique
 * vers l'espace personnel.
 */
@Component({
  selector: 'app-register',
  imports: [FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  error = signal('');

  submit(): void {
    if (!this.name.trim() || !this.email.trim() || !this.password) {
      this.error.set('Tous les champs sont obligatoires.');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error.set('Les mots de passe ne correspondent pas.');
      return;
    }
    if (this.password.length < 6) {
      this.error.set('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    // Inscription réussie → navigation automatique vers le profil
    this.router.navigate(['/users']);
  }
}
