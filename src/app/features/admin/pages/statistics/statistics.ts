import { Component, inject } from '@angular/core';
import { ConferenceService } from '../../../../core/services/conference.service';

@Component({
  selector: 'app-admin-statistics',
  imports: [],
  templateUrl: './statistics.html',
})
export class Statistics {
  private conferenceService = inject(ConferenceService);

  readonly conferences = this.conferenceService.conferences;

  readonly totalPlaces = () =>
    this.conferences().reduce((sum, c) => sum + c.maxParticipants, 0);

  readonly totalBooked = () =>
    this.conferences().reduce((sum, c) => sum + c.nbParticipants, 0);

  readonly fillRate = () => {
    const total = this.totalPlaces();
    return total === 0 ? 0 : Math.round((this.totalBooked() / total) * 100);
  };
}
