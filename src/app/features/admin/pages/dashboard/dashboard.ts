import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConferenceService } from '../../../../core/services/conference.service';
import { BookingService } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);

  readonly conferences = this.conferenceService.conferences;
  readonly bookings = this.bookingService.bookedConferences;
}
