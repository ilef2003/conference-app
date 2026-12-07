# Architecture de l'Application ConferenceApp

## 📋 Contexte du Prosit

**Problématique initiale :**
- Logique métier couplée aux composants d'affichage
- Duplication de code entre composants
- Tentative d'instanciation manuelle avec `new ConferenceListComponent()`
- Pas de synchronisation des données entre composants
- Tests unitaires impossibles à maintenir

**Solution implémentée :**
- Séparation des responsabilités via Services Angular
- Injection de Dépendances avec l'API moderne `inject()`
- Réactivité avec Angular Signals
- Architecture évolutive et testable

---

## 🏗️ Architecture en Couches

```
┌─────────────────────────────────────────────────────┐
│              PRESENTATION LAYER                      │
│  (Composants - Responsables de l'affichage)        │
│                                                      │
│  ┌──────────────────┐    ┌────────────────┐        │
│  │ ConferenceList   │    │    Navbar       │        │
│  │   Component      │    │   Component     │        │
│  └────────┬─────────┘    └────────┬───────┘        │
│           │                        │                 │
└───────────┼────────────────────────┼─────────────────┘
            │                        │
            │   inject()             │   inject()
            ▼                        ▼
┌───────────────────────────────────────────────────────┐
│              BUSINESS LOGIC LAYER                     │
│         (Services - Logique métier)                   │
│                                                       │
│  ┌────────────────────┐    ┌──────────────────┐    │
│  │ ConferenceService  │    │  BookingService   │    │
│  │  (providedIn:      │◄───┤  (providedIn:     │    │
│  │   'root')          │    │   'root')         │    │
│  └────────────────────┘    └──────────────────┘    │
│                                                       │
│  • Gestion du catalogue   • Gestion des réservations │
│  • Filtrage               • Vérification disponibilité│
│  • Sélection              • Synchronisation          │
└───────────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────┐
│                    DATA LAYER                         │
│              (Signals - État réactif)                 │
│                                                       │
│  • conferences: Signal<Conference[]>                  │
│  • bookings: Signal<Booking[]>                        │
│  • searchTerm: Signal<string>                         │
│  • upcomingConferences: ComputedSignal<Conference[]>  │
│  • bookingsCount: ComputedSignal<number>              │
└───────────────────────────────────────────────────────┘
```

---

## 🎯 Principe de Responsabilité Unique (SRP)

### Avant (Architecture problématique)

```typescript
// ❌ MAUVAISE PRATIQUE : Tout dans le composant
class ConferenceListComponent {
  conferences = [...]; // Données
  searchTerm = '';     // État UI
  
  get upcomingConferences() { ... } // Logique métier
  
  register(conference) {           // Logique métier
    conference.nbParticipants++;
  }
}
```

**Problèmes :**
- Le composant fait trop de choses
- Impossible de partager les données avec d'autres composants
- Difficile à tester
- Pas de synchronisation

### Après (Architecture refactorisée)

```typescript
// ✅ BONNE PRATIQUE : Séparation des responsabilités

// 1. SERVICE : Gestion des conférences
@Injectable({ providedIn: 'root' })
class ConferenceService {
  private conferencesSignal = signal([...]);
  upcomingConferences = computed(() => ...);
}

// 2. SERVICE : Gestion des réservations
@Injectable({ providedIn: 'root' })
class BookingService {
  private bookingsSignal = signal([]);
  bookingsCount = computed(() => ...);
  register(conference) { ... }
}

// 3. COMPOSANT : Affichage uniquement
class ConferenceListComponent {
  private conferenceService = inject(ConferenceService);
  private bookingService = inject(BookingService);
  
  // Délégation au service
  register(c) { this.bookingService.register(c); }
}
```

---

## 🔄 Flux de Données Réactif

### Scénario : Inscription à une conférence

```
1. USER ACTION
   └─► Clic sur "S'inscrire" dans ConferenceListComponent

2. COMPONENT
   └─► register(conference: Conference)
       └─► Délègue au BookingService

3. BOOKING SERVICE
   └─► register(conference)
       ├─► Vérifie la disponibilité
       ├─► Ajoute la réservation : bookingsSignal.update()
       └─► Met à jour les participants : conferenceService.updateParticipantCount()

4. SIGNALS PROPAGATION (Automatique !)
   ├─► bookingsCount (computed) se recalcule
   ├─► conferences (signal) se met à jour
   └─► upcomingConferences (computed) se recalcule

5. UI UPDATE (Automatique !)
   ├─► NavbarComponent : Le badge affiche le nouveau compteur
   ├─► ConferenceListComponent : Les places restantes sont mises à jour
   └─► Toute autre partie de l'app affichant ces données est synchronisée
```

**Avantage des Signals :**
- Pas de subscriptions manuelles
- Pas de `ChangeDetectorRef.detectChanges()`
- Mises à jour ciblées et performantes
- Détection automatique des dépendances

---

## 💉 Injection de Dépendances

### Périmètre d'injection : `providedIn: 'root'`

```typescript
@Injectable({
  providedIn: 'root', // ← Instance unique partagée
})
export class BookingService { ... }
```

**Justification du choix :**

✅ **Instance unique** : Tous les composants partagent la même instance
✅ **État global** : Les réservations doivent être cohérentes partout
✅ **Synchronisation** : Un changement dans un composant se reflète partout
✅ **Performance** : Pas de création d'instances multiples
✅ **Tree-shakable** : Le service est supprimé si non utilisé (build optimisé)

### Alternative : `providers: []` au niveau composant

```typescript
@Component({
  providers: [BookingService], // ❌ NE PAS FAIRE pour les réservations
})
```

**Quand l'utiliser :**
- État isolé par composant (ex: formulaire temporaire)
- Pas de partage entre composants
- Réinitialisation à chaque création du composant

**Pourquoi pas ici :**
- Chaque composant aurait sa propre instance
- Pas de synchronisation entre NavbarComponent et ConferenceListComponent
- Les données de réservation seraient incohérentes

---

## 🔧 API moderne Angular : `inject()`

### Avant : Constructor Injection

```typescript
// ❌ Ancienne approche (toujours valide mais verbeux)
constructor(
  private conferenceService: ConferenceService,
  private bookingService: BookingService
) {}
```

### Après : Function-based Injection

```typescript
// ✅ Approche moderne Angular 14+
private conferenceService = inject(ConferenceService);
private bookingService = inject(BookingService);
```

**Avantages :**
- Plus concis et lisible
- Fonctionne dans les fonctions (guards, resolvers, interceptors)
- Facilite la composition fonctionnelle
- Préparation pour les futures évolutions d'Angular

---

## 🧪 Testabilité Améliorée

### Avant : Tests impossibles

```typescript
// ❌ Composant fortement couplé
it('should register to conference', () => {
  const component = new ConferenceListComponent(); // Pas de DI
  // Comment mocker les données ? Impossible !
});
```

### Après : Tests faciles

```typescript
// ✅ Services mockables
it('should register to conference', () => {
  const mockBookingService = {
    register: jest.fn().mockReturnValue(true)
  };
  
  TestBed.configureTestingModule({
    providers: [
      { provide: BookingService, useValue: mockBookingService }
    ]
  });
  
  const component = TestBed.createComponent(ConferenceList);
  component.register(mockConference);
  
  expect(mockBookingService.register).toHaveBeenCalledWith(mockConference);
});
```

---

## 📊 Comparaison Avant/Après

| Aspect | AVANT (Problématique) | APRÈS (Refactorisé) |
|--------|----------------------|---------------------|
| **Responsabilités** | Tout dans le composant | Séparation claire (services) |
| **Partage de données** | Duplication de code | Instance unique partagée |
| **Synchronisation** | Manuelle + incohérente | Automatique via Signals |
| **Instanciation** | `new Component()` ❌ | Injection de dépendances ✅ |
| **Réactivité** | Getters + change detection | Signals + computed |
| **Testabilité** | Impossible | Services mockables |
| **Maintenabilité** | Difficile | Facile (SRP) |
| **Performance** | Change detection complète | Updates ciblées (Signals) |

---

## 🎓 Réponse à la Question Centrale

> **Comment la mise en place de Services dédiés et du système d'Injection de Dépendances permet-elle de centraliser la gestion d'un catalogue de conférences et de synchroniser l'état des réservations à travers toute l'application ?**

### Réponse :

1. **Centralisation via Services**
   - Les Services (`ConferenceService`, `BookingService`) deviennent la **source unique de vérité** pour les données
   - Toute la logique métier est concentrée dans les services, pas dans les composants
   - Principe de responsabilité unique respecté : composants = affichage, services = logique

2. **Instance unique via `providedIn: 'root'`**
   - L'injection au niveau root garantit une **instance unique partagée**
   - Tous les composants (Navbar, Liste, Profil, Dashboard) accèdent à la même instance
   - Pas de duplication, pas de désynchronisation

3. **Réactivité via Angular Signals**
   - Les Signals (`signal()`, `computed()`) propagent automatiquement les changements
   - Quand `bookingsSignal.update()` est appelé, tous les computed signals se recalculent
   - L'UI de tous les composants se met à jour automatiquement sans code supplémentaire

4. **Injection de Dépendances moderne**
   - `inject()` permet aux composants de recevoir les services sans couplage fort
   - Facilite les tests (services mockables)
   - Évite l'anti-pattern `new Component()`

**Résultat :** Un système cohérent, synchronisé, maintenable et évolutif où l'état des réservations est partagé en temps réel entre toutes les parties de l'application.

---

## 🚀 Prochaines Étapes

Pour aller plus loin, l'architecture peut être étendue avec :

1. **Backend API** : Remplacer les données statiques par des appels HTTP
2. **State Management** : Ajouter NgRx ou Akita pour des flux complexes
3. **AuthService** : Gérer l'authentification utilisateur
4. **NotificationService** : Afficher des toasts de confirmation
5. **Persistence** : Sauvegarder les réservations dans localStorage
6. **Routing** : Navigation entre pages de conférences
7. **Lazy Loading** : Charger les modules à la demande

---

## 📚 Références

- [Angular Dependency Injection](https://angular.dev/guide/di)
- [Angular Signals](https://angular.dev/guide/signals)
- [Injectable Services](https://angular.dev/guide/di/creating-injectable-service)
- [Modern Angular with inject()](https://angular.dev/api/core/inject)
