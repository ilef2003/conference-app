import { Routes } from '@angular/router';

/**
 * Routes de la fonctionnalité "users" (loadChildren).
 *
 * Démontre les CHILD ROUTES : un layout (UsersLayout) avec un
 * <router-outlet> enfant, et deux écrans enfants (profil, amis).
 */
export const USER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./users-layout/users-layout').then((m) => m.UsersLayout),
    children: [
      {
        // Route enfant par défaut
        path: '',
        redirectTo: 'profile',
        pathMatch: 'full',
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./user-profile/user-profile').then((m) => m.UserProfile),
        title: 'Mon profil',
      },
      {
        path: 'friends',
        loadComponent: () =>
          import('./friends-list/friends-list').then((m) => m.FriendsList),
        title: 'Mes amis',
      },
    ],
  },
];
