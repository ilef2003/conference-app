import { Injectable, signal, computed } from '@angular/core';
import { Conference } from '../models/conference';

/**
 * Service responsable de la gestion du catalogue des conférences.
 * 
 * Responsabilités :
 * - Fournir la liste des conférences disponibles
 * - Filtrer les conférences par critères (date, recherche)
 * - Gérer l'état de sélection d'une conférence
 * 
 * Périmètre : providedIn: 'root'
 * Justification : Instance unique partagée dans toute l'application
 * pour garantir la cohérence des données du catalogue.
 */
@Injectable({
  providedIn: 'root',
})
export class ConferenceService {
  // Signal contenant toutes les conférences (source de vérité unique)
  private conferencesSignal = signal<Conference[]>([
    {
      id: 1,
      title: 'Angular 21 Conference',
      description: 'Découverte des nouveautés d’Angular 21.',
      date: new Date(2027, 10, 15),
      place: 'Tunis',
      maxParticipants: 50,
      nbParticipants: 25,
    },
    {
      id: 2,
      title: 'Signals Workshop',
      description: 'Atelier pratique sur les Signals Angular.',
      date: new Date(2027, 10, 30),
      place: 'Ariana',
      maxParticipants: 30,
      nbParticipants: 24,
    },
    {
      id: 3,
      title: 'Web Conference',
      description: 'Conférence sur les technologies du web moderne.',
      date: new Date(2027, 10, 20),
      place: 'Sousse',
      maxParticipants: 40,
      nbParticipants: 40,
    },
  ]);

  // Signal pour le terme de recherche
  private searchTermSignal = signal<string>('');

  // Signal pour la conférence sélectionnée
  private selectedConferenceSignal = signal<Conference | null>(null);

  // Exposition en lecture seule des conférences
  readonly conferences = this.conferencesSignal.asReadonly();

  // Computed signal : conférences à venir filtrées par la recherche
  readonly upcomingConferences = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const term = this.searchTermSignal().trim().toLowerCase();
    
    return this.conferencesSignal().filter(
      (conference) =>
        conference.date >= today &&
        conference.title.toLowerCase().includes(term)
    );
  });

  // Computed signal : nombre total de conférences à venir
  readonly upcomingConferencesCount = computed(() => 
    this.upcomingConferences().length
  );

  // Exposition en lecture seule de la conférence sélectionnée
  readonly selectedConference = this.selectedConferenceSignal.asReadonly();

  // Exposition en lecture seule du terme de recherche
  readonly searchTerm = this.searchTermSignal.asReadonly();

  /**
   * Met à jour le terme de recherche
   */
  setSearchTerm(term: string): void {
    this.searchTermSignal.set(term);
  }

  /**
   * Sélectionne une conférence
   */
  selectConference(conference: Conference | null): void {
    this.selectedConferenceSignal.set(conference);
  }

  /**
   * Récupère une conférence par son ID
   */
  getConferenceById(id: number): Conference | undefined {
    return this.conferencesSignal().find((c) => c.id === id);
  }

  /**
   * Met à jour le nombre de participants d'une conférence
   * (utilisé par BookingService)
   */
  updateParticipantCount(conferenceId: number, newCount: number): void {
    this.conferencesSignal.update((conferences) =>
      conferences.map((conf) =>
        conf.id === conferenceId
          ? { ...conf, nbParticipants: newCount }
          : conf
      )
    );
  }
}
