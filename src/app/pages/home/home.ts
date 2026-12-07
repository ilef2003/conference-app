import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConferenceService } from '../../core/services/conference.service';
import { BookingService } from '../../core/services/booking.service';

/**
 * Page d'accueil — page unique chargée via loadComponent.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);

  readonly upcomingConferencesCount =
    this.conferenceService.upcomingConferencesCount;
  readonly bookingsCount = this.bookingService.bookingsCount;
}
