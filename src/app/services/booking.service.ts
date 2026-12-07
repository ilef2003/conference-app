import { Injectable, signal, computed, inject } from '@angular/core';
import { Conference } from '../models/conference';
import { ConferenceService } from './conference.service';

/**
 * Interface représentant une réservation utilisateur
 */
export interface Booking {
  conferenceId: number;
  userId: string;
  bookingDate: Date;
}

/**
 * Service responsable de la gestion des réservations.
 * 
 * Responsabilités :
 * - Gérer les inscriptions aux conférences
 * - Suivre les réservations de l'utilisateur connecté
 * - Vérifier la disponibilité des places
 * - Synchroniser l'état des réservations dans toute l'application
 * 
 * Périmètre : providedIn: 'root'
 * Justification : Instance unique partagée garantissant que toutes les parties
 * de l'application (navbar, liste, profil, dashboard) voient les mêmes réservations
 * en temps réel grâce aux Signals.
 */
@Injectable({
  providedIn: 'root',
})
export class BookingService {
  // Injection du ConferenceService pour accéder au catalogue
  private conferenceService = inject(ConferenceService);

  // Signal contenant les réservations de l'utilisateur
  private bookingsSignal = signal<Booking[]>([]);

  // Exposition en lecture seule des réservations
  readonly bookings = this.bookingsSignal.asReadonly();

  // Computed signal : nombre de réservations actives
  readonly bookingsCount = computed(() => this.bookingsSignal().length);

  // Computed signal : IDs des conférences réservées
  readonly bookedConferenceIds = computed(() =>
    this.bookingsSignal().map((b) => b.conferenceId)
  );

  // Computed signal : détails des conférences réservées
  readonly bookedConferences = computed(() => {
    const ids = this.bookedConferenceIds();
    const allConferences = this.conferenceService.conferences();
    return allConferences.filter((conf) => ids.includes(conf.id));
  });

  /**
   * Inscrit l'utilisateur à une conférence
   * 
   * @param conference - La conférence à réserver
   * @returns true si l'inscription a réussi, false sinon
   */
  register(conference: Conference): boolean {
    // Récupérer l'état le plus récent depuis le ConferenceService
    const current = this.conferenceService.getConferenceById(conference.id);
    if (!current) {
      console.warn(`Conférence ${conference.id} introuvable`);
      return false;
    }

    // Vérifier si l'utilisateur est déjà inscrit
    if (this.isBooked(current.id)) {
      console.warn(`Déjà inscrit à la conférence ${current.title}`);
      return false;
    }

    // Vérifier la disponibilité des places
    if (current.nbParticipants >= current.maxParticipants) {
      console.warn(`Aucune place disponible pour ${current.title}`);
      return false;
    }

    // Créer la réservation
    const newBooking: Booking = {
      conferenceId: current.id,
      userId: this.getCurrentUserId(), // Simulé pour le moment
      bookingDate: new Date(),
    };

    // Ajouter la réservation
    this.bookingsSignal.update((bookings) => [...bookings, newBooking]);

    // Mettre à jour le nombre de participants dans le service des conférences
    this.conferenceService.updateParticipantCount(
      current.id,
      current.nbParticipants + 1
    );

    console.log(`Inscription réussie à ${current.title}`);
    return true;
  }

  /**
   * Annule une réservation
   * 
   * @param conferenceId - L'ID de la conférence à annuler
   * @returns true si l'annulation a réussi, false sinon
   */
  cancelBooking(conferenceId: number): boolean {
    const booking = this.bookingsSignal().find(
      (b) => b.conferenceId === conferenceId
    );

    if (!booking) {
      console.warn('Réservation non trouvée');
      return false;
    }

    // Supprimer la réservation
    this.bookingsSignal.update((bookings) =>
      bookings.filter((b) => b.conferenceId !== conferenceId)
    );

    // Mettre à jour le nombre de participants
    const conference = this.conferenceService.getConferenceById(conferenceId);
    if (conference) {
      this.conferenceService.updateParticipantCount(
        conferenceId,
        conference.nbParticipants - 1
      );
    }

    console.log(`❌ Réservation annulée`);
    return true;
  }

  /**
   * Vérifie si l'utilisateur est inscrit à une conférence
   * 
   * @param conferenceId - L'ID de la conférence à vérifier
   * @returns true si l'utilisateur est inscrit, false sinon
   */
  isBooked(conferenceId: number): boolean {
    return this.bookingsSignal().some((b) => b.conferenceId === conferenceId);
  }

  /**
   * Vérifie si une conférence est complète
   * 
   * @param conference - La conférence à vérifier
   * @returns true si la conférence est complète, false sinon
   */
  isFull(conference: Conference): boolean {
    return conference.nbParticipants >= conference.maxParticipants;
  }

  /**
   * Récupère l'ID de l'utilisateur connecté
   * (Simulé pour le moment - à remplacer par un AuthService)
   */
  private getCurrentUserId(): string {
    return 'user-123'; // TODO: Intégrer avec un service d'authentification
  }
}
