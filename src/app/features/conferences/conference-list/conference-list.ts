import { Component, inject } from '@angular/core';
import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Conference } from '../../../core/models/conference';
import { ConferenceService } from '../../../core/services/conference.service';
import { BookingService } from '../../../core/services/booking.service';

/**
 * Liste des conférences — écran principal du feature "conferences".
 *
 * Responsable uniquement de l'affichage :
 * - les données viennent de ConferenceService (DI)
 * - les réservations passent par BookingService (DI)
 * - la navigation vers le détail délègue au Router
 */
@Component({
  selector: 'app-conference-list',
  imports: [FormsModule, NgClass, UpperCasePipe, DatePipe],
  templateUrl: './conference-list.html',
  styleUrl: './conference-list.css',
})
export class ConferenceList {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);
  private router = inject(Router);

  upcomingConferences = this.conferenceService.upcomingConferences;
  searchTerm = '';

  /**
   * Met à jour le terme de recherche dans le service
   */
  onSearchChange(): void {
    this.conferenceService.setSearchTerm(this.searchTerm);
  }

  /**
   * Navigue vers la page de détails (lazy) de la conférence
   */
  goToDetails(conference: Conference): void {
    this.router.navigate(['/conferences', 'details', conference.id]);
  }

  /**
   * Inscrit l'utilisateur à une conférence puis redirige
   * automatiquement vers la page de confirmation.
   */
  register(conference: Conference): void {
    const success = this.bookingService.register(conference);
    if (success) {
      this.router.navigate(['/conferences', 'confirmation', conference.id], {
        queryParams: { source: 'list' },
      });
    }
  }

  isBooked(conference: Conference): boolean {
    return this.bookingService.isBooked(conference.id);
  }

  isFull(conference: Conference): boolean {
    return this.bookingService.isFull(conference);
  }
}
