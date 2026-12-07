import { Component, inject } from '@angular/core';
import { BookingService } from '../services/booking.service';

/**
 * Composant Navbar refactorisé : synchronisé automatiquement avec les réservations.
 * 
 * Changements architecturaux :
 * ✅ Injection du BookingService via inject()
 * ✅ Affichage en temps réel du nombre de réservations
 * ✅ Synchronisation automatique grâce aux Signals
 * ✅ Pas de duplication de code
 * ✅ Pas d'instanciation manuelle avec 'new'
 * 
 * Résultat : Quand l'utilisateur s'inscrit à une conférence depuis
 * ConferenceListComponent, le compteur dans la navbar se met à jour
 * automatiquement sans aucun code supplémentaire !
 */
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  // Injection du BookingService (même instance que dans ConferenceList)
  private bookingService = inject(BookingService);

  // Exposition du compteur de réservations (computed signal)
  // Se met à jour automatiquement quand une réservation est ajoutée/supprimée
  bookingsCount = this.bookingService.bookingsCount;

  isAdmin = true;
  links = ['Accueil', 'Profil', 'Conférences', 'Amis', 'Notifications', 'Admin'];
  activeLink = 'Accueil';

  select(link: string, event: Event) {
    event.preventDefault();
    this.activeLink = link;
  }
}
