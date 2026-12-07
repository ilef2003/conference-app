import { Routes } from '@angular/router';

/**
 * Routes de la fonctionnalité "admin" (loadChildren).
 *
 * Fonctionnalité rarement utilisée → ne doit JAMAIS être chargée
 * au démarrage. Tout le feature (layout + écrans) est un chunk
 * séparé, téléchargé uniquement à la première navigation vers /admin.
 *
 * Child routes : le layout (sidebar) affiche les écrans enfants
 * dans son propre <router-outlet>.
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Admin — Tableau de bord',
      },
      {
        path: 'statistics',
        loadComponent: () =>
          import('./pages/statistics/statistics').then((m) => m.Statistics),
        title: 'Admin — Statistiques',
      },
      {
        path: 'speakers',
        loadComponent: () =>
          import('./pages/speakers/speakers').then((m) => m.Speakers),
        title: 'Admin — Intervenants',
      },
      {
        path: 'payment',
        loadComponent: () =>
          import('./pages/payment/payment').then((m) => m.Payment),
        title: 'Admin — Paiement en ligne',
      },
      {
        path: 'user-management',
        loadComponent: () =>
          import('./pages/user-management/user-management').then(
            (m) => m.UserManagement
          ),
        title: 'Admin — Gestion des utilisateurs',
      },
    ],
  },
];
