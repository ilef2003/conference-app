# Guide de Démonstration - Services et Injection de Dépendances

## 🎯 Objectif

Ce guide vous permet de **voir en action** la synchronisation en temps réel des réservations grâce aux Services et aux Signals Angular.

---

## 🚀 Lancer l'Application

```bash
cd conference-app
ng serve
```

Ouvrez votre navigateur sur `http://localhost:4200/`

---

## ✅ Scénarios de Démonstration

### Scénario 1 : Synchronisation Automatique Navbar ↔ Liste

**Objectif :** Démontrer que le compteur de la navbar se met à jour automatiquement quand on s'inscrit à une conférence.

1. **Observer la navbar**
   - Le lien "Conférences" n'a pas de badge initialement
   - Compteur de réservations = 0

2. **S'inscrire à une conférence**
   - Cliquer sur "S'inscrire" pour "Angular 21 Conference"
   
3. **Résultat attendu**
   - ✅ Un badge rouge avec "1" apparaît sur "Conférences" dans la navbar
   - ✅ Le nombre de places restantes diminue dans la liste
   - ✅ **AUCUN code supplémentaire n'a été nécessaire pour cette synchronisation !**

4. **S'inscrire à une deuxième conférence**
   - Cliquer sur "S'inscrire" pour "Signals Workshop"
   
5. **Résultat attendu**
   - ✅ Le badge passe à "2" automatiquement
   - ✅ Les deux conférences ont leurs places mises à jour

**Explication technique :**
```typescript
// Dans NavbarComponent
bookingsCount = this.bookingService.bookingsCount;
// ↑ C'est un computed signal qui se met à jour automatiquement

// Dans le template
{{ bookingsCount() }}
// ↑ Angular détecte le changement et met à jour l'UI
```

---

### Scénario 2 : Filtrage en Temps Réel

**Objectif :** Démontrer la réactivité du filtrage avec les Signals.

1. **Observer la liste**
   - 3 conférences affichées

2. **Taper "Angular" dans la barre de recherche**
   - La liste se filtre instantanément
   - Seule "Angular 21 Conference" reste visible

3. **Effacer la recherche**
   - Les 3 conférences réapparaissent

**Explication technique :**
```typescript
// Dans ConferenceService
upcomingConferences = computed(() => {
  const term = this.searchTermSignal().trim().toLowerCase();
  return this.conferencesSignal().filter(
    (c) => c.title.toLowerCase().includes(term)
  );
});
// ↑ Recalcul automatique quand searchTermSignal change
```

---

### Scénario 3 : Gestion des Contraintes Métier

**Objectif :** Démontrer que les règles métier sont centralisées dans le service.

1. **Tenter de s'inscrire à "Web Conference"**
   - Cette conférence est complète (40/40 participants)
   
2. **Résultat attendu**
   - ❌ Le bouton est désactivé (attribut `[disabled]="isFull(c)"`)
   - ❌ Si on force le clic, le service refuse l'inscription
   - ⚠️ Message dans la console : "Aucune place disponible"

3. **Tenter de s'inscrire deux fois à la même conférence**
   - S'inscrire à "Angular 21 Conference"
   - Essayer de s'inscrire à nouveau
   
4. **Résultat attendu**
   - ❌ Le service refuse la deuxième inscription
   - ⚠️ Message dans la console : "Déjà inscrit à la conférence"

**Explication technique :**
```typescript
// Dans BookingService
register(conference: Conference): boolean {
  // Vérifications centralisées
  if (this.isBooked(conference.id)) return false;
  if (this.isFull(conference)) return false;
  
  // Logique d'inscription
  this.bookingsSignal.update(bookings => [...bookings, newBooking]);
  return true;
}
```

---

### Scénario 4 : Inspection des Signals dans DevTools

**Objectif :** Observer l'état interne de l'application avec Angular DevTools.

1. **Installer Angular DevTools** (Chrome/Edge)
   - https://angular.dev/tools/devtools

2. **Ouvrir DevTools Angular**
   - F12 → Onglet "Angular"

3. **Naviguer dans l'arbre de composants**
   - Sélectionner `ConferenceList`
   - Observer les propriétés injectées : `conferenceService`, `bookingService`

4. **Observer les Signals**
   - Voir les valeurs de `upcomingConferences()`, `bookingsCount()`
   - S'inscrire à une conférence
   - Observer les valeurs se mettre à jour en temps réel

5. **Vérifier l'instance unique**
   - Sélectionner `Navbar`
   - Vérifier que `bookingService` est la même instance (même référence mémoire)

---

## 🧪 Tests Unitaires

### Lancer les tests

```bash
ng test
```

### Tests importants à observer

1. **ConferenceService**
   ```bash
   ✓ should filter conferences by search term
   ✓ should update participant count
   ✓ should maintain reactivity with signals
   ```

2. **BookingService**
   ```bash
   ✓ should not allow duplicate registrations
   ✓ should not register to a full conference
   ✓ should synchronize with ConferenceService
   ✓ should maintain reactivity across components
   ```

**Avantage de l'architecture :**
- Les tests sont simples à écrire
- Les services sont mockables
- Les comportements sont prévisibles

---

## 📊 Comparaison Avant/Après dans le Code

### AVANT : Couplage Fort

```typescript
// ❌ ConferenceListComponent (ancien code)
export class ConferenceList {
  conferences = [...]; // Données en dur dans le composant
  
  get upcomingConferences() {
    return this.conferences.filter(...); // Logique métier dans le composant
  }
  
  register(conference) {
    conference.nbParticipants++; // Mutation directe
  }
}

// ❌ Navbar (ancien code)
export class Navbar {
  // Comment afficher le nombre de réservations ?
  // Tentative 1 : Duplication de code
  // Tentative 2 : new ConferenceListComponent() ← ANTI-PATTERN !
}
```

### APRÈS : Services et DI

```typescript
// ✅ ConferenceListComponent (nouveau code)
export class ConferenceList {
  private conferenceService = inject(ConferenceService); // DI
  private bookingService = inject(BookingService);       // DI
  
  upcomingConferences = this.conferenceService.upcomingConferences; // Délégation
  
  register(conference) {
    this.bookingService.register(conference); // Délégation
  }
}

// ✅ Navbar (nouveau code)
export class Navbar {
  private bookingService = inject(BookingService); // Même instance !
  
  bookingsCount = this.bookingService.bookingsCount; // Synchronisé automatiquement
}
```

**Résultat :**
- Pas de duplication
- Synchronisation automatique
- Code maintenable
- Tests faciles

---

## 🔍 Inspection du Flux de Données

### Ouvrir la Console du Navigateur

```bash
F12 → Console
```

### Observer les logs lors d'une inscription

```
✅ Inscription réussie à Angular 21 Conference
```

### Observer les logs lors d'une tentative d'inscription invalide

```
⚠️ Déjà inscrit à la conférence Angular 21 Conference
⚠️ Aucune place disponible pour Web Conference
```

Ces logs proviennent du `BookingService` qui centralise toute la logique.

---

## 🎓 Points Clés à Retenir

### 1. Instance Unique (`providedIn: 'root'`)

```typescript
@Injectable({ providedIn: 'root' })
export class BookingService { ... }
```

- **Une seule instance** partagée dans toute l'application
- Tous les composants voient les mêmes données
- Garantit la cohérence de l'état

### 2. Signals pour la Réactivité

```typescript
private bookingsSignal = signal<Booking[]>([]);
readonly bookingsCount = computed(() => this.bookingsSignal().length);
```

- **Réactivité fine-grained** : seules les parties dépendantes sont recalculées
- Pas de subscriptions manuelles
- Performance optimale

### 3. Injection via `inject()`

```typescript
private bookingService = inject(BookingService);
```

- API moderne Angular 14+
- Plus concise que le constructor injection
- Fonctionne dans les fonctions

### 4. Séparation des Responsabilités

- **Services** : Logique métier + État
- **Composants** : Affichage + Interactions utilisateur
- **Models** : Structures de données

---

## 🚀 Exercices Supplémentaires

### Exercice 1 : Afficher la Liste des Réservations

Créer un nouveau composant `BookingListComponent` qui affiche toutes les conférences réservées.

**Indices :**
```typescript
export class BookingListComponent {
  private bookingService = inject(BookingService);
  bookedConferences = this.bookingService.bookedConferences;
}
```

**Résultat attendu :**
- Le composant se met à jour automatiquement quand on ajoute/supprime une réservation
- Aucun code de synchronisation nécessaire !

### Exercice 2 : Ajouter un Bouton "Annuler"

Dans `ConferenceListComponent`, ajouter un bouton pour annuler une réservation.

**Indices :**
```typescript
cancel(conference: Conference): void {
  this.bookingService.cancelBooking(conference.id);
}
```

**Résultat attendu :**
- Le compteur de la navbar diminue automatiquement
- Les places disponibles augmentent

### Exercice 3 : Afficher le Badge dans le Header

Modifier `HeaderComponent` pour afficher le nombre de réservations.

**Solution :**
```typescript
export class Header {
  private bookingService = inject(BookingService);
  bookingsCount = this.bookingService.bookingsCount;
}
```

**Démonstration :**
- Navbar, Header, et tout autre composant affichent le même compteur
- Tous se synchronisent automatiquement !

---

## 📚 Documentation Complémentaire

- **Architecture détaillée** : Voir `ARCHITECTURE.md`
- **Code source des services** : `src/app/services/`
- **Tests unitaires** : `src/app/services/*.spec.ts`

---

## ❓ Questions de Compréhension

1. **Pourquoi `providedIn: 'root'` est-il crucial pour la synchronisation ?**
   - Réponse : Instance unique partagée entre tous les composants

2. **Comment les Signals propagent-ils les changements automatiquement ?**
   - Réponse : Les computed signals trackent leurs dépendances et se recalculent quand elles changent

3. **Que se passerait-il si on utilisait `new BookingService()` dans chaque composant ?**
   - Réponse : Chaque composant aurait sa propre instance, pas de synchronisation

4. **Pourquoi est-il plus facile de tester les services que les composants couplés ?**
   - Réponse : Les services peuvent être mockés, les dépendances sont injectées

---

## 🎉 Conclusion

Cette démonstration illustre comment une architecture basée sur les **Services**, l'**Injection de Dépendances** et les **Signals** résout les problèmes de :
- ❌ Couplage fort
- ❌ Duplication de code
- ❌ Désynchronisation
- ❌ Testabilité

Et apporte :
- ✅ Séparation des responsabilités
- ✅ Synchronisation automatique
- ✅ Code maintenable
- ✅ Tests faciles

**L'architecture est la clé d'une application Angular évolutive et robuste !**
