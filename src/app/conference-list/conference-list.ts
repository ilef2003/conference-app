import { Component, inject } from '@angular/core';
import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conference } from '../models/conference';
import { ConferenceDetails } from '../conference-details/conference-details';
import { ConferenceService } from '../services/conference.service';
import { BookingService } from '../services/booking.service';

/**
 * Composant refactorisé : responsable uniquement de l'affichage.
 *
 * Changements architecturaux :
 * - Injection de dépendances via inject() (API moderne Angular)
 * - Logique métier déléguée aux services
 * - Utilisation de Signals pour la réactivité
 * - Synchronisation automatique avec les autres composants
 * - Testabilité améliorée (services mockables)
 */
@Component({
  selector: 'app-conference-list',
  imports: [FormsModule, NgClass, UpperCasePipe, DatePipe, ConferenceDetails],
  templateUrl: './conference-list.html',
  styleUrl: './conference-list.css',
})
export class ConferenceList {
  // Injection des services via inject()
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);

  // Exposition des signals pour le template
  upcomingConferences = this.conferenceService.upcomingConferences;
  selectedConference = this.conferenceService.selectedConference;

  // Champ lié au input de recherche [(ngModel)]
  searchTerm = '';

  /**
   * Met à jour le terme de recherche dans le service
   * (appelé par (ngModelChange))
   */
  onSearchChange(): void {
    this.conferenceService.setSearchTerm(this.searchTerm);
  }

  /**
   * Sélectionne une conférence pour afficher ses détails
   */
  select(conference: Conference): void {
    this.conferenceService.selectConference(conference);
  }

  /**
   * Inscrit l'utilisateur à une conférence.
   * Délègue au BookingService qui gère toute la logique métier.
   */
  register(conference: Conference): void {
    this.bookingService.register(conference);
  }

  /**
   * Vérifie si l'utilisateur est déjà inscrit à une conférence
   */
  isBooked(conference: Conference): boolean {
    return this.bookingService.isBooked(conference.id);
  }

  /**
   * Vérifie si une conférence est complète
   */
  isFull(conference: Conference): boolean {
    return this.bookingService.isFull(conference);
  }
}
