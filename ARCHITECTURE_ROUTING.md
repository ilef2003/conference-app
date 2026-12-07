# Prosit 2 (Seance 5) — Concevoir le système de navigation

## Question centrale

> Comment organiser les différentes pages d'une application Angular afin de
> mettre en place un système de navigation fiable et intuitif ?

## Réponse en une phrase

Chaque écran = un **composant**, chaque page = une **URL** déclarée dans la
table de routes, un seul **`<router-outlet>`** dans le shell affiche le
composant actif, et les liens **`routerLink` / `routerLinkActive`** permettent
de naviguer sans rechargement en marquant visuellement la page active.

---

## 1. Recensement des écrans et association URL ↔ composant

| Écran recensé | URL | Composant | Chargement |
|---|---|---|---|
| Accueil | `/` | `Home` | loadComponent |
| Liste des conférences | `/conferences` | `ConferenceList` | loadChildren (feature) |
| Détail d'une conférence | `/conferences/details/:id` | `ConferenceDetailPage` | loadComponent |
| Confirmation d'inscription | `/conferences/confirmation/:id` | `ConferenceConfirmation` | loadComponent |
| Inscription | `/register` | `Register` | loadComponent |
| Contact | `/contact` | `Contact` | loadComponent |
| Profil utilisateur | `/users/profile` | `UserProfile` | loadChildren + child route |
| Amis | `/users/friends` | `FriendsList` | child route |
| Page introuvable | `**` (toute URL inconnue) | `PageNotFound` | loadComponent |

## 2. Où afficher le contenu de la page sélectionnée ?

Dans le shell de l'application (`app.html`) : le layout (header, navbar,
footer) est **permanent**, seule la zone centrale change.

```html
<app-header></app-header>
<app-navbar></app-navbar>
<main class="page">
  <router-outlet></router-outlet>   <!-- le composant de la route active -->
</main>
<app-footer></app-footer>
```

Une seule page est visible à la fois : le Router remplace le contenu du
`router-outlet` à chaque navigation.

## 3. Naviguer sans recharger l'application

```html
<!-- navbar.html -->
<a routerLink="/conferences" routerLinkActive="active"
   [routerLinkActiveOptions]="{ exact: link === '/' }">
```

- `routerLink` au lieu de `href` : le Router intercepte le clic, met à jour
  l'URL via l'History API et change uniquement le composant du outlet —
  pas de rechargement, l'état des services est conservé.
- `routerLinkActive="active"` : le lien de la page courante reçoit la classe
  CSS `active` (fond bleu dans la navbar) → **identification visuelle de la
  page active**.
- `exact: true` sur `/` pour que "Accueil" ne reste pas actif sur toutes les
  URLs.

## 4. URL vide, URL inexistante, boutons du navigateur

| Cas | Comportement implémenté |
|---|---|
| Aucune URL saisie (`/`) | Route `path: ''` → page d'accueil |
| URL inexistante | Route wildcard `path: '**'` → page 404 avec lien de retour |
| Boutons Précédent / Suivant | History API : le Router réaffiche l'état précédent, sans rechargement |
| Accès direct par URL | Toute URL est partageable (`/contact`, `/conferences/details/2`) |

```ts
// app.routes.ts
{ path: '', loadComponent: () => ... Home },   // URL vide
...
{ path: '**', loadComponent: () => ... PageNotFound },  // wildcard, TOUJOURS en dernier
```

Règle importante : le wildcard est déclaré **en dernier**, car le Router
évalue les routes dans l'ordre.

## 5. Réponses aux questions du problème

| Question | Réponse |
|---|---|
| Comment représenter les pages ? | 1 page = 1 composant Angular autonome |
| Comment associer une URL ? | Table de routes (`Routes`), 1 entrée par page |
| Où afficher le contenu ? | `<router-outlet>` du shell |
| Naviguer sans recharger ? | `routerLink` (Router + History API) |
| URL vide ? | Redirection `''` → Accueil |
| URL inexistante ? | Wildcard `**` → page 404 |

## 6. Fiabilité et intuitivité

- **Cohérence** : chaque URL est unique et descriptive (`/users/friends`
  plutôt que `/page5`).
- **Prévisibilité** : la navbar reflète toujours la page active
  (`routerLinkActive`), même après un retour navigateur.
- **Évolutivité** : ajouter une page = 1 composant + 1 entrée dans la table
  de routes ; les URLs existantes ne changent pas (les routes paramétrées
  `/:id` absorbent naturellement le catalogue qui grandit).
