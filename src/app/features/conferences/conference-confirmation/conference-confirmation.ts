import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ConferenceService } from '../../../core/services/conference.service';
import { BookingService } from '../../../core/services/booking.service';

/**
 * Page de confirmation d'inscription.
 *
 * Démontre les 4 objectifs du prosit "Navigation dynamique" :
 *
 * 1. Routes paramétrées    → /conferences/confirmation/:id
 * 2. input()               → le paramètre :id lié automatiquement
 *    (withComponentInputBinding, sans subscribe())
 * 3. toSignal()            → les query params d'ActivatedRoute
 *    convertis en Signal (aucun subscribe manuel, aucune fuite mémoire)
 * 4. Router                → navigation programmatique depuis le métier
 */
@Component({
  selector: 'app-conference-confirmation',
  imports: [RouterLink, DatePipe],
  templateUrl: './conference-confirmation.html',
  styleUrl: './conference-confirmation.css',
})
export class ConferenceConfirmation {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // 1+2 : paramètre de route :id lié automatiquement en Signal
  readonly id = input.required<string>();

  // 3 : query params → Signal via toSignal (alternative moderne aux subscribe)
  // ex : /conferences/confirmation/2?source=list
  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: null,
  });

  readonly source = computed(
    () => this.queryParamMap()?.get('source') ?? 'direct'
  );

  // Conférence correspondant à l'identifiant dans l'URL
  readonly conference = computed(() =>
    this.conferenceService.getConferenceById(Number(this.id()))
  );

  // La réservation existe-t-elle toujours ? (réactif)
  readonly isBooked = computed(() => {
    const c = this.conference();
    return !!c && this.bookingService.isBooked(c.id);
  });

  /**
   * 4 : navigation programmatique déclenchée par le métier.
   * L'annulation d'une réservation redirige automatiquement
   * vers la liste, sans clic de navigation.
   */
  cancelAndGoBack(): void {
    const c = this.conference();
    if (c) {
      this.bookingService.cancelBooking(c.id);
    }
    this.router.navigate(['/conferences']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
