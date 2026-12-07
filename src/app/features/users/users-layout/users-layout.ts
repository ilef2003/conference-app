import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/**
 * Layout de l'espace personnel (child routes).
 *
 * Contient une navigation interne (onglets) et un <router-outlet>
 * où les écrans enfants (profil, amis) sont affichés.
 */
@Component({
  selector: 'app-users-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './users-layout.html',
  styleUrl: './users-layout.css',
})
export class UsersLayout {
  tabs = [
    { label: 'Mon profil', link: './profile' },
    { label: 'Mes amis', link: './friends' },
  ];
}
