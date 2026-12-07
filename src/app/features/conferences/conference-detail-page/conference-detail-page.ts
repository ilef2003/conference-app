import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ConferenceService } from '../../../core/services/conference.service';
import { BookingService } from '../../../core/services/booking.service';

/**
 * Page de détails d'une conférence (routée, lazy via loadComponent).
 *
 * withComponentInputBinding : le paramètre de route :id
 * est automatiquement lié à l'input `id` ci-dessous,
 * sans injecter ActivatedRoute manuellement.
 */
@Component({
  selector: 'app-conference-detail-page',
  imports: [RouterLink, DatePipe],
  templateUrl: './conference-detail-page.html',
  styleUrl: './conference-detail-page.css',
})
export class ConferenceDetailPage {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);
  private router = inject(Router);

  // Paramètre de route lié automatiquement (string car issu de l'URL)
  readonly id = input.required<string>();

  // Conférence correspondante, recalculée si l'id change
  readonly conference = computed(() =>
    this.conferenceService.getConferenceById(Number(this.id()))
  );

  readonly isBooked = computed(
    () => this.conference() !== undefined && this.bookingService.isBooked(this.conference()!.id)
  );

  readonly isFull = computed(() => {
    const c = this.conference();
    return !!c && c.nbParticipants >= c.maxParticipants;
  });

  readonly remaining = computed(() => {
    const c = this.conference();
    return c ? c.maxParticipants - c.nbParticipants : 0;
  });

  /**
   * Inscription + navigation programmatique :
   * la redirection vers la confirmation est déclenchée
   * par le résultat du traitement métier, sans clic utilisateur.
   */
  register(): void {
    const c = this.conference();
    if (!c) return;

    const success = this.bookingService.register(c);
    if (success) {
      // Navigation dynamique avec query param de provenance
      this.router.navigate(['/conferences', 'confirmation', c.id], {
        queryParams: { source: 'details' },
      });
    }
  }

  back(): void {
    this.router.navigate(['/conferences']);
  }
}
