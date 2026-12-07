# Prosit 4 — Architecture de navigation modulaire et performante

## Question centrale

> Comment concevoir une architecture de navigation modulaire et performante
> capable d'accompagner l'évolution de l'application ?

## Réponse en une phrase

En découpant l'application en **features indépendants** chargés à la demande
(`loadComponent` pour une page unique, `loadChildren` pour un ensemble d'écrans
liés), on obtient un bundle initial minimal, des fichiers de routes courts par
feature, et une structure où chaque équipe peut travailler sur son feature sans
conflit.

---

## Organisation modulaire retenue

```
src/app/
├── app.config.ts          # bootstrap + provideRouter(withComponentInputBinding)
├── app.routes.ts          # routes racines : 5 entrées + wildcard
├── app.ts / app.html      # shell : header + navbar + <router-outlet> + footer
│
├── core/                  # partagé par tous les features (eager)
│   ├── models/            # Conference, ...
│   └── services/          # ConferenceService, BookingService (root)
│
├── layout/                # coquille partagée (eager)
│   ├── header/
│   ├── navbar/            # routerLink + badge des réservations
│   └── footer/
│
├── pages/
│   └── home/              # PAGE UNIQUE → loadComponent
│
└── features/
    ├── conferences/       # FEATURE MULTI-ÉCRANS → loadChildren
    │   ├── conferences.routes.ts
    │   ├── conference-list/
    │   └── conference-detail-page/   # route 'details/:id' (lazy 2e niveau)
    │
    ├── users/             # FEATURE MULTI-ÉCRANS → loadChildren + CHILD ROUTES
    │   ├── users.routes.ts
    │   ├── users-layout/  # onglets + <router-outlet> enfant
    │   ├── user-profile/   # route enfant 'profile'
    │   └── friends-list/   # route enfant 'friends'
    │
    ├── notifications/     # PAGE UNIQUE → loadComponent
    │
    └── admin/             # FEATURE RAREMENT UTILISÉ → loadChildren
        ├── admin.routes.ts
        ├── admin-layout/  # sidebar + <router-outlet> enfant
        └── pages/
            ├── dashboard/
            ├── statistics/
            ├── speakers/
            ├── payment/
            └── user-management/
```

---

## Règle de décision : loadComponent vs loadChildren

| Situation | API | Exemple du projet |
|---|---|---|
| Une seule page, pas de sous-navigation | `loadComponent` | Accueil, Notifications |
| Plusieurs écrans liés (navigation interne) | `loadChildren` | Conferences, Users, Admin |
| Un écran lourd à l'intérieur d'un feature | `loadComponent` interne | `details/:id` dans conferences |

```ts
// app.routes.ts — page unique
{ path: '', loadComponent: () => import('./pages/home/home').then(m => m.Home) },

// app.routes.ts — feature complet
{ path: 'conferences', loadChildren: () =>
    import('./features/conferences/conferences.routes').then(m => m.CONFERENCE_ROUTES) },
```

---

## Child routes

Les features Users et Admin utilisent un **layout** possédant son propre
`<router-outlet>` et des **routes enfants** :

```ts
// users.routes.ts
{
  path: '',
  loadComponent: () => import('./users-layout/users-layout').then(m => m.UsersLayout),
  children: [
    { path: '', redirectTo: 'profile', pathMatch: 'full' },
    { path: 'profile', loadComponent: () => ... },
    { path: 'friends', loadComponent: () => ... },
  ],
}
```

Le layout affiche des onglets (`routerLink="./profile"`) et l'écran enfant
s'affiche dans le `<router-outlet>` interne. URLs obtenues :
`/users/profile`, `/users/friends`, `/admin/dashboard`, `/admin/statistics`, etc.

---

## Paramètres de route : `details/:id`

`withComponentInputBinding()` lie automatiquement le paramètre d'URL à l'input
du composant, sans injecter `ActivatedRoute` :

```ts
// conference-detail-page.ts
readonly id = input.required<string>();              // param :id de l'URL
readonly conference = computed(() =>
  this.conferenceService.getConferenceById(Number(this.id())));
```

---

## Résultat mesuré (build de production)

| Métrique | Avant (tout eager) | Après (lazy) |
|---|---|---|
| Bundle initial | 279 kB / 75 kB transférés | **269 kB / 73 kB** (shell uniquement) |
| Features | tout dans main | 15+ chunks lazy (conferences 4.1 kB, admin-layout 2.4 kB, ...) |
| Chargement admin | au démarrage | uniquement à la navigation vers `/admin` |

L'utilisateur type (conférences + espace personnel) ne télécharge jamais le
code d'administration, de paiement ni de statistiques.

---

## Bénéfices par problème du prosit

| Problème constaté | Réponse architecturale |
|---|---|
| Temps de chargement initial important | Seul le shell + core sont eager ; chaque feature est un chunk séparé |
| Fonctionnalités rarement utilisées chargées | `loadChildren` sur `/admin` : 0 octet téléchargé avant navigation |
| Fichier de routes illisible | `app.routes.ts` = 5 entrées ; chaque feature gère son `*.routes.ts` |
| Nouvelles fonctionnalités | Ajouter `features/<nom>/` + 1 entrée `loadChildren` — rien d'autre ne change |
| Plusieurs équipes en parallèle | Un feature = un dossier + une équipe ; plus de conflits de merge sur un fichier central |
| Distinguer page unique / multi-écrans | `loadComponent` vs `loadChildren`, règle explicite ci-dessus |

---

## Évolutivité (fonctionnalités futures)

Ajouter une nouvelle fonctionnalité (ex. "speakers côté client") :

1. Créer `features/speakers/` + `speakers.routes.ts`
2. Ajouter dans `app.routes.ts` :
   ```ts
   { path: 'speakers', loadChildren: () =>
       import('./features/speakers/speakers.routes').then(m => m.SPEAKER_ROUTES) }
   ```
3. Ajouter le lien dans la navbar.

Aucun composant existant n'est modifié : le shell et les features sont
découplés, seule la table de routage centrale change d'une ligne.
