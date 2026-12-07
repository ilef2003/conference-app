import { Routes } from '@angular/router';
import { ConferenceList } from './conference-list/conference-list';

/**
 * Routes de la fonctionnalité "conferences" (loadChildren).
 *
 * Tout ce feature est dans un chunk séparé, chargé uniquement
 * quand l'utilisateur navigue vers /conferences.
 */
export const CONFERENCE_ROUTES: Routes = [
  {
    path: '',
    // Écran principal : chargé avec le chunk du feature
    component: ConferenceList,
    title: 'Conférences',
  },
  {
    // Écran de confirmation après inscription (navigation programmée)
    path: 'confirmation/:id',
    loadComponent: () =>
      import('./conference-confirmation/conference-confirmation').then(
        (m) => m.ConferenceConfirmation
      ),
    title: 'Inscription confirmée',
  },
  {
    // Écran de détail : lazy au second niveau (loadComponent)
    path: 'details/:id',
    loadComponent: () =>
      import('./conference-detail-page/conference-detail-page').then(
        (m) => m.ConferenceDetailPage
      ),
    title: 'Détails de la conférence',
  },
];
