import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConferenceService } from '../../../core/services/conference.service';
import { BookingService } from '../../../core/services/booking.service';

/**
 * Layout d'administration (child routes).
 *
 * Sidebar de navigation + <router-outlet> pour les écrans admin.
 * Les données proviennent des mêmes services partagés que le
 * reste de l'application (providedIn: 'root').
 */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);

  readonly conferencesCount = this.conferenceService.upcomingConferencesCount;
  readonly bookingsCount = this.bookingService.bookingsCount;

  menu = [
    { label: 'Tableau de bord', link: './dashboard', icon: '📊' },
    { label: 'Statistiques', link: './statistics', icon: '📈' },
    { label: 'Intervenants', link: './speakers', icon: '🎤' },
    { label: 'Paiement en ligne', link: './payment', icon: '💳' },
    { label: 'Utilisateurs', link: './user-management', icon: '👥' },
  ];
}
