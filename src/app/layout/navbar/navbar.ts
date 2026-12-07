import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BookingService } from '../../core/services/booking.service';

/**
 * Navbar de navigation principale.
 *
 * - routerLink / routerLinkActive pour la navigation lazy
 * - Badge de réservations synchronisé via BookingService (Signals)
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private bookingService = inject(BookingService);

  // Compteur de réservations synchronisé en temps réel
  bookingsCount = this.bookingService.bookingsCount;

  isAdmin = true;

  links = [
    { label: 'Accueil', link: '/' },
    { label: 'Conférences', link: '/conferences' },
    { label: 'Mon espace', link: '/users' },
    { label: 'Amis', link: '/users/friends' },
    { label: 'Notifications', link: '/notifications' },
    { label: 'Inscription', link: '/register' },
    { label: 'Contact', link: '/contact' },
    { label: 'Admin', link: '/admin', adminOnly: true },
  ];
}
