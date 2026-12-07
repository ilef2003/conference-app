import { Component, inject } from '@angular/core';
import { ConferenceService } from '../../../../core/services/conference.service';
import { BookingService } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);

  readonly conferences = this.conferenceService.conferences;
  readonly bookings = this.bookingService.bookedConferences;
}
