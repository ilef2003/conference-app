# Prosit 1 — Pourquoi un système de navigation ?

## Question centrale

> Comment concevoir un système de navigation permettant d'offrir une meilleure
> expérience utilisateur tout en facilitant l'organisation et la maintenance
> de l'application ?

---

## 1. Analyse des limites de la solution actuelle (V1 booléenne)

La V1 affichait/masquait les écrans avec des variables :

```ts
// ❌ AVANT — V1 sans navigation
export class App {
  showHome = true;
  showConference = false;
  showRegistration = false;

  openConferences() {
    this.showHome = false;
    this.showConference = true;       // chaque écran connaît tous les autres
    this.showRegistration = false;
  }
}
```

```html
<app-home *ngIf="showHome"></app-home>
<app-conference-list *ngIf="showConference"></app-conference-list>
<app-register *ngIf="showRegistration"></app-register>
```

### Chaque difficulté signalée, expliquée techniquement

| Réclamation utilisateur | Cause dans la V1 | Conséquence |
|---|---|---|
| Impossible de revenir à la liste après un événement | L'état "écran courant" vit dans des booléens, il n'y a pas d'historique | L'utilisateur doit re-cliquer dans la navbar |
| L'URL ne reflète pas le contenu | Une seule URL `/` pour toute l'application | On ne sait pas où on est |
| Impossible de partager le lien d'une conférence | Aucune URL n'identifie une conférence | Impossible d'envoyer `...?conf=2` fiable |
| F5 ramène à l'accueil | Le serveur ressert l'index, l'état booléen est réinitialisé | Perte du contexte |
| Précédent/Suivant cassés | L'History API n'est pas utilisée, rien n'est poussé dans l'historique | Le bouton quitte ou ne fait rien |
| Maintenance difficile | Chaque nouvel écran ajoute N booléens + N conditions `*ngIf`, tous les composants chargés d'office | Complexité en O(n²), bundle monolithique |

**Diagnostic : le problème n'est pas cosmétique, c'est l'absence d'une source
de vérité pour "où suis-je".**

---

## 2. La solution : le Router Angular

Principe : **l'URL devient l'état de navigation**. Une table de routes
(URL → composant) remplace les booléens.

```ts
// ✅ APRÈS — table de routes déclarative
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then(m => m.Home) },
  { path: 'conferences', loadChildren: () =>
      import('./features/conferences/conferences.routes').then(m => m.CONFERENCE_ROUTES) },
  { path: 'register',  loadComponent: () => ... },
  { path: 'contact',   loadComponent: () => ... },
  { path: '**',        loadComponent: () => ... },  // 404
];
```

```html
<!-- shell unique : le layout est permanent, seule la zone active change -->
<router-outlet></router-outlet>
```

## 3. Correspondance problème → mécanisme Router

| Réclamation | Mécanisme Router | Effet |
|---|---|---|
| Revenir à la liste | Navigation + `router.navigate(['/conferences'])` | 1 clic, 1 ligne |
| URL = contenu | Route paramétrée `/conferences/details/:id` | L'URL identifie la conférence |
| Partager un lien | URLs directes stables | `/conferences/details/2` s'ouvre sur la bonne fiche |
| F5 | L'URL est re-servie, le Router réaffiche la page | Contexte conservé |
| Précédent/Suivant | History API pilotée par le Router | Navigation arrière réelle |
| Maintenance | 1 page = 1 composant + 1 entrée de route, lazy | Ajout d'écran sans toucher à l'existant |

## 4. Architecture mise en place dans ce projet

```
URL                    → Composant (chargement)
─────────────────────────────────────────────────
/                      → Home            (loadComponent)
/conferences           → feature         (loadChildren)
/conferences/details/2 → ConferenceDetailPage (route paramétrée)
/register              → Register         (loadComponent)
/contact               → Contact          (loadComponent)
/users/profile         → UserProfile      (child route)
/**                    → PageNotFound     (404)
```

- **Shell** : header + navbar + `<router-outlet>` + footer, permanents.
- **Page active identifiable** : `routerLinkActive="active"` surligne le lien
  courant dans la navbar.
- **Navigation sans rechargement** : `routerLink` (pas de `href`), le Router
  met à jour l'URL et remplace uniquement le composant du outlet.
- **Testabilité** : `app.routes.spec.ts` vérifie que chaque écran annoncé a
  bien une route, que la wildcard 404 est en dernière position et que les
  features sont lazy.

## 5. Bénéfices mesurés

| Indicateur | V1 (booléens) | V2 (Router) |
|---|---|---|
| URL partageable | 1 (`/`) | 9+, toutes stables |
| Boutons navigateur | non fonctionnels | fonctionnels (History API) |
| Rechargement (F5) | retour accueil | reste sur la page |
| Écrans chargés au démarrage | tous | shell seul (lazy) |
| Ajout d'un écran | N booléens + N `*ngIf` | 1 composant + 1 route |
| "Où suis-je" | aucune source de vérité | l'URL (+ `routerLinkActive`) |

## Conclusion

La V1 échouait parce que la navigation était **un état interne de
l'application**. Le Router la transforme en **état partageable et
restaurable : l'URL**. C'est ce qui apporte à la fois la meilleure expérience
utilisateur (retour, partage, refresh, favoris) et la maintenance
(ajouter une page = ajouter une route, sans modifier l'existant).
