import { Routes } from '@angular/router';

/**
 * Configuration centrale du routage.
 *
 * Stratégie de chargement :
 * - Page unique          → loadComponent (1 seul composant à charger)
 * - Fonctionnalité       → loadChildren  (plusieurs écrans liés, 1 chunk par feature)
 *
 * Les fonctionnalités rarement utilisées (admin) ne sont JAMAIS chargées
 * au démarrage : elles ne sont téléchargées que si l'utilisateur y navigue.
 */
export const routes: Routes = [
  {
    path: '',
    // Page unique : accueil → loadComponent
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: 'Conference App — Accueil',
  },
  {
    // Fonctionnalité multi-écrans : catalogue + détails → loadChildren
    path: 'conferences',
    loadChildren: () =>
      import('./features/conferences/conferences.routes').then(
        (m) => m.CONFERENCE_ROUTES
      ),
  },
  {
    // Fonctionnalité multi-écrans : espace personnel → loadChildren
    path: 'users',
    loadChildren: () =>
      import('./features/users/users.routes').then((m) => m.USER_ROUTES),
  },
  {
    // Page unique : notifications → loadComponent
    path: 'notifications',
    loadComponent: () =>
      import('./features/notifications/notifications').then(
        (m) => m.Notifications
      ),
    title: 'Notifications',
  },
  {
    // Page unique : inscription (création de compte) → loadComponent
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register').then((m) => m.Register),
    title: 'Inscription',
  },
  {
    // Page unique : contact → loadComponent
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact').then((m) => m.Contact),
    title: 'Contact',
  },
  {
    // Fonctionnalité d'administration (rarement utilisée) → loadChildren
    path: 'admin',
    loadChildren: () =>
      import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    // URL inexistante → page 404 dédiée
    path: '**',
    loadComponent: () =>
      import('./pages/page-not-found/page-not-found').then(
        (m) => m.PageNotFound
      ),
    title: 'Page introuvable',
  },
];
