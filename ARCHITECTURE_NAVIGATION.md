# Prosit — Navigation dynamique

## Question centrale

> Comment rendre la navigation plus dynamique et réactive tout en limitant
> la complexité du code ?

## Réponse en une phrase

En liant les paramètres de route directement à des **`input()` Signals**
(`withComponentInputBinding`), en convertissant le reste de l'Observable
routing via **`toSignal()`**, et en déclenchant la navigation depuis le métier
avec le **service Router**, on obtient une navigation 100 % réactive sans
aucun `subscribe()` manuel.

---

## 1. Identifier automatiquement la conférence sélectionnée

Route paramétrée + input binding :

```ts
// conferences.routes.ts
{ path: 'details/:id', loadComponent: () =>
    import('./conference-detail-page/...').then(m => m.ConferenceDetailPage) }

// conference-detail-page.ts — AUCUN subscribe, AUCUN ActivatedRoute
readonly id = input.required<string>();   // ← lié au paramètre :id
readonly conference = computed(() =>
  this.conferenceService.getConferenceById(Number(this.id())));
```

C'est `withComponentInputBinding()` (déclaré dans `app.config.ts`) qui fait
la liaison URL → input. Le composant reste un composant "normal", testable
sans contexte de route.

## 2. Accès direct par identifiant

- URL directe : `/conferences/details/2` fonctionne (partageable, bookmarkable).
- Depuis le tableau de bord admin : `[routerLink]="['/conferences', 'details', c.id]"`
  → chaque ligne du catalogue admin pointe vers la fiche.

## 3. Fini les subscribe() : Signals partout

Deux mécanismes selon le besoin :

| Besoin | API | Code |
|---|---|---|
| Paramètre de route (`:id`) | `input.required<string>()` | lié automatiquement |
| Query params, data de route | `ActivatedRoute` + `toSignal()` | 1 ligne, désouscription automatique |

Exemple réel (page de confirmation) :

```ts
private readonly queryParamMap = toSignal(this.route.queryParamMap, {
  initialValue: null,
});
readonly source = computed(() => this.queryParamMap()?.get('source') ?? 'direct');
```

`toSignal()` souscrit **et** désouscrit automatiquement à la destruction du
composant : impossible d'oublier un `unsubscribe()`, impossible de fuiter.

## 4. Navigation programmatique déclenchée par le métier

Après une inscription réussie, la redirection est automatique :

```ts
// liste ET page de détails
register(conference: Conference): void {
  const success = this.bookingService.register(conference);
  if (success) {
    this.router.navigate(['/conferences', 'confirmation', conference.id], {
      queryParams: { source: 'list' },   // ou 'details'
    });
  }
}
```

La page de confirmation `/conferences/confirmation/:id` :
- lit `:id` via `input()` ;
- lit `?source=...` via `toSignal(queryParamMap)` ;
- vérifie **réactivement** que la réservation existe (`computed` sur
  `BookingService`) : si la réservation est annulée ailleurs, l'affichage
  s'adapte seul ;
- « Annuler ma réservation » déclenche le métier (`cancelBooking`) **puis**
  la navigation (`router.navigate(['/conferences'])`) — deux actions métier
  enchaînées sans clic de navigation supplémentaire.

## Flux complet

```
/conferences (liste)
    │ clic "S'inscrire" (ou bouton de la fiche /details/:id)
    ▼
BookingService.register()  ── échec ──▶ rien (badge inchangé, message console)
    │ succès
    ▼
router.navigate(['/conferences/confirmation/:id'], { source })
    │
    ▼
Confirmation : input() :id + toSignal(queryParamMap)
    │  "Annuler"  →  cancelBooking() puis navigate(['/conferences'])
    ▼
retour automatique à la liste
```

## Réponse aux difficultés de l'équipe

| Difficulté | Solution |
|---|---|
| Identifier la conférence sélectionnée | `:id` → `input.required()` (auto-binding) |
| Accès direct par identifiant | URLs paramétrées partageables + routerLink dynamique |
| `subscribe()` partout | `input()` + `toSignal()` (zéro désouscription manuelle) |
| Navigation après inscription | `router.navigate()` dans le flux métier + query param de provenance |

## Ce qui a été ajouté dans ce prosit

- `conference-confirmation/` — page de confirmation (route `confirmation/:id`)
- Redirection automatique après `register()` depuis la liste et la fiche
- `toSignal()` sur `queryParamMap` avec affichage de la provenance
- Lien direct par ID depuis le dashboard admin
- Annulation + navigation enchaînées programmatiquement
