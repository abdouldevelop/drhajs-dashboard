# MODULE SECRÉTAIRE - DRHAJS Dashboard

**Version** : 1.0.0
**Date de création** : 30 janvier 2026
**Auteur** : Expert en sécurité et architecture logicielle
**Basé sur** : Analyse complète du module Secrétaire

---

## Table des Matières

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Architecture du Module](#2-architecture-du-module)
3. [Pages et Composants](#3-pages-et-composants)
4. [API et Endpoints](#4-api-et-endpoints)
5. [Gestion des Justificatifs](#5-gestion-des-justificatifs)
6. [Permissions et Restrictions](#6-permissions-et-restrictions)
7. [Navigation et Menu](#7-navigation-et-menu)
8. [Différences avec Module Directeur](#8-différences-avec-module-directeur)
9. [Fonctionnalités Avancées](#9-fonctionnalités-avancées)
10. [Spécifications Techniques](#10-spécifications-techniques)

---

## 1. Vue d'Ensemble

### 1.1 Définition du Rôle

Le **Secrétaire** est un rôle opérationnel qui gère l'administration quotidienne du personnel d'une direction. Contrairement au Directeur qui a un rôle décisionnel, le Secrétaire assure le suivi administratif, la gestion des justificatifs et le monitoring des présences.

### 1.2 Portée des Données

**IMPORTANT** : Le Secrétaire a accès à **l'intégralité de sa direction**, et non pas uniquement à un service spécifique.

```
Portée des données :
┌─────────────────────────────────────┐
│      DIRECTION (Complète)           │
│  ┌──────────┐  ┌──────────┐        │
│  │ Service  │  │ Service  │  ...   │
│  │    A     │  │    B     │        │
│  └──────────┘  └──────────┘        │
│                                     │
│  Secrétaire voit TOUS les agents   │
│  de TOUS les services de la         │
│  direction assignée                 │
└─────────────────────────────────────┘
```

**Filtrage backend** : Les données sont automatiquement filtrées côté serveur en fonction de la `direction_id` extraite du JWT du Secrétaire.

### 1.3 Capacités Principales

| Capacité | Statut | Détails |
|----------|--------|---------|
| **Consultation** | ✅ Oui | Dashboard, agents, absents, retards, missions |
| **Soumission justificatifs** | ✅ Oui | Peut soumettre pour les agents de sa direction |
| **Validation justificatifs** | ❌ Non | Réservé exclusivement au rôle RH |
| **Upload fichiers** | ✅ Oui | PDF, JPG, PNG (max 5 Mo) |
| **Statistiques** | ✅ Oui | Stats par période (jour, semaine, mois, année, custom) |
| **Rapports** | ❌ Non | Pas de page rapports dédiée |
| **Export données** | ❌ Non | Fonctionnalité non disponible |
| **Gestion utilisateurs** | ❌ Non | Réservé au rôle Admin |

### 1.4 Statistiques du Module

- **Nombre de pages** : 7
- **Nombre de méthodes API** : 9 (secretaireApi)
- **Routes protégées** : 7 (strict SECRETAIRE-only)
- **Items menu** : 6
- **Permissions spécifiques** : 3 (VIEW_DIRECTION_STATS, VIEW_OWN_DIRECTION_ONLY, SUBMIT_JUSTIFICATIFS)

---

## 2. Architecture du Module

### 2.1 Structure des Fichiers

```
src/
├── pages/
│   └── secretaire/
│       ├── SecretaireDashboard.jsx         # Page d'accueil (dashboard)
│       ├── SecretaireAgents.jsx            # Liste des agents
│       ├── SecretaireAgentDetail.jsx       # Détail d'un agent
│       ├── SecretaireAbsents.jsx           # Liste des absents
│       ├── SecretaireRetards.jsx           # Liste des retardataires
│       ├── SecretaireMissions.jsx          # Liste des agents en mission
│       └── SecretaireJustificatifs.jsx     # Gestion des justificatifs
│
├── services/
│   └── api.js                              # API secretaireApi (lignes 513-546)
│
├── routes/
│   └── index.jsx                           # Routes protégées Secrétaire
│
└── utils/
    └── constants.js                        # Menu, routes, permissions
```

### 2.2 Flux de Navigation

```
┌─────────────────────────────────────────────────────────────┐
│                   /secretaire (Dashboard)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Total   │  │ Présents │  │ Absents  │  │ Retards  │   │
│  │  Agents  │  │          │  │          │  │          │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  Tableau récent : 10 premiers agents                        │
└─────────────────────────────────────────────────────────────┘
         │            │            │            │
         ▼            ▼            ▼            ▼
    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
    │ Agents  │  │ Absents │  │ Retards │  │Missions │
    └─────────┘  └─────────┘  └─────────┘  └─────────┘
         │
         ▼
    ┌────────────────────┐
    │ Agent Detail       │
    │ (historique mois)  │
    └────────────────────┘

    ┌────────────────────┐
    │ Justificatifs      │
    │ (soumission +      │
    │  consultation)     │
    └────────────────────┘
```

### 2.3 Authentification et Sécurité

**Protection des routes** :
```jsx
<ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
  <SecretaireDashboard />
</ProtectedRoute>
```

**Filtrage des données** :
- Backend filtre automatiquement par `direction_id` du JWT
- Pas de filtre client-side supplémentaire nécessaire
- Token JWT inclus dans chaque requête API via `Authorization: Bearer <token>`

**Permissions requises** :
1. `VIEW_DIRECTION_STATS` - Voir les statistiques de la direction
2. `VIEW_OWN_DIRECTION_ONLY` - Limiter aux données de sa propre direction
3. `SUBMIT_JUSTIFICATIFS` - Soumettre des justificatifs

---

## 3. Pages et Composants

### 3.1 Page 1 : SecretaireDashboard (Tableau de bord)

**Route** : `/secretaire`
**Fichier** : `src/pages/secretaire/SecretaireDashboard.jsx`
**Rôle** : Page d'accueil avec vue d'ensemble de la direction

#### 3.1.1 Sections de la Page

**Section 1 : En-tête Direction**
```
┌─────────────────────────────────────┐
│  Ma Direction                        │
│  Direction des Ressources Humaines  │
│  Code: DRH                           │
└─────────────────────────────────────┘
```

**Section 2 : Cartes de Statistiques** (4 cartes)

| Carte | Icône | Couleur | Données |
|-------|-------|---------|---------|
| Total Agents | 👥 Users | Vert foncé #49655a | `stats.total_agents` |
| Présents | ✅ CheckCircle | Vert #22c55e | `stats.presents` |
| Absents | ❌ XCircle | Rouge #ef4444 | `stats.absents` |
| Retards | ⏰ Clock | Orange #f39323 | `stats.retards` |

**Section 3 : Sélecteur de Période**

Options disponibles :
- **Jour** (par défaut) - Aujourd'hui
- **Semaine** - Semaine en cours
- **Mois** - Mois en cours
- **Année** - Année en cours
- **Custom** - Plage de dates personnalisée

**Section 4 : Cartes d'Action Rapide** (4 boutons)

| Bouton | Destination | Icône |
|--------|-------------|-------|
| Voir tous les agents | `/secretaire/agents` | Users |
| Voir les absents | `/secretaire/absents` | UserX |
| Voir les retards | `/secretaire/retards` | AlarmClock |
| Voir les missions | `/secretaire/missions` | Briefcase |

**Section 5 : Tableau Agents Récents**

Affiche les 10 premiers agents avec :
- Nom complet (nom + prénom)
- Heure d'arrivée (format HH:MM)
- Heure de départ (format HH:MM)
- Statut de la journée (badge couleur)

Statuts possibles :
- **Présent** (vert)
- **Absent** (rouge)
- **Retard** (orange)
- **Mission** (bleu)
- **Justifié** (violet)

#### 3.1.2 API Calls

```javascript
// Récupération des statistiques avec période
const stats = await secretaireApi.getStats({
  periode: 'jour',
  date: '2026-01-30'
});

// Récupération de la liste des agents
const agents = await secretaireApi.getAgents('2026-01-30');
```

**Paramètres période** :
```javascript
buildPeriodParams('jour', { date: '2026-01-30' })
// Retourne : { periode: 'jour', date: '2026-01-30' }

buildPeriodParams('semaine', { semaine: '2026-W05' })
// Retourne : { periode: 'semaine', semaine: '2026-W05' }

buildPeriodParams('mois', { mois: '2026-01' })
// Retourne : { periode: 'mois', mois: '2026-01' }

buildPeriodParams('custom', { date_debut: '2026-01-01', date_fin: '2026-01-31' })
// Retourne : { periode: 'custom', date_debut: '2026-01-01', date_fin: '2026-01-31' }
```

#### 3.1.3 Comportement

**Auto-refresh** :
- Se déclenche quand la période ou les paramètres de date changent
- Utilise `useEffect` avec `[periode, dateParams]` comme dépendances
- Charge les stats et agents en parallèle via `Promise.all()`

**États d'affichage** :
- **Loading** : Affiche `LoadingScreen` pendant le chargement
- **Error** : Affiche `ErrorMessage` avec bouton "Réessayer"
- **Empty** : Affiche message "Aucune donnée disponible"
- **Success** : Affiche toutes les sections avec données

---

### 3.2 Page 2 : SecretaireAgents (Liste des agents)

**Route** : `/secretaire/agents`
**Fichier** : `src/pages/secretaire/SecretaireAgents.jsx`
**Rôle** : Liste complète de tous les agents de la direction

#### 3.2.1 Structure de la Page

**En-tête** :
```
┌─────────────────────────────────────┐
│  Agents (142)                        │
│  Liste complète des agents           │
└─────────────────────────────────────┘
```

**DataTable avec 5 colonnes** :

| # | Colonne | Contenu | Largeur | Sortable |
|---|---------|---------|---------|----------|
| 1 | Agent | Nom complet (nom + prénom) | 40% | Oui |
| 2 | Matricule | Numéro matricule | 20% | Oui |
| 3 | Absences | Nombre d'absences | 15% | Oui |
| 4 | Retards | Nombre de retards | 15% | Oui |
| 5 | Actions | Bouton "Voir détail" | 10% | Non |

#### 3.2.2 Fonctionnalités

**Recherche** :
- Champs recherchés : Nom, Prénom, Matricule
- Temps réel (pas de debounce)
- Case insensitive
- Affichage du nombre de résultats

**Tri** :
- Tri par colonne (clic sur en-tête)
- Indicateurs visuels : ▲ (ascendant) ▼ (descendant)
- Tri alphabétique pour texte, numérique pour nombres

**Pagination** :
- 15 agents par page
- Boutons Précédent / Suivant
- Indicateur : "Page X sur Y"
- Navigation clavier possible

**Navigation** :
- Clic sur ligne → `/secretaire/agent/:matricule`
- Bouton "Voir détail" → même destination

#### 3.2.3 API Call

```javascript
const agents = await secretaireApi.getAgents();

// Réponse attendue :
[
  {
    id: "uuid",
    matricule: "MAT12345",
    nom: "KOUASSI",
    prenoms: "Jean Marc",
    nbr_absences: 2,
    nbr_retards: 5
  },
  // ...
]
```

---

### 3.3 Page 3 : SecretaireAgentDetail (Détail agent)

**Route** : `/secretaire/agent/:matricule`
**Fichier** : `src/pages/secretaire/SecretaireAgentDetail.jsx`
**Rôle** : Vue détaillée d'un agent avec historique mensuel

#### 3.3.1 Sections de la Page

**Section 1 : En-tête Agent**
```
┌────────────────────────────────────────┐
│  ← Retour                               │
│  KOUASSI Jean Marc (MAT12345)          │
└────────────────────────────────────────┘
```

**Section 2 : Sélecteur de Mois**
```html
<input type="month" value="2026-01" />
```
Format : `YYYY-MM`

**Section 3 : Statistiques Mensuelles** (4 cartes)

| Carte | Icône | Couleur | Données |
|-------|-------|---------|---------|
| Jours Travaillés | 💼 Briefcase | Vert #49655a | `agentData.jours_travailles` |
| Absences | ❌ XCircle | Rouge #ef4444 | `agentData.absences` |
| Retards | ⏰ Clock | Orange #f39323 | `agentData.retards` |
| Missions | ✈️ Plane | Bleu #3b82f6 | `agentData.missions` |

**Section 4 : Historique des Pointages**

DataTable avec 4 colonnes :

| # | Colonne | Contenu | Format |
|---|---------|---------|--------|
| 1 | Date | Date du pointage | DD/MM/YYYY |
| 2 | Arrivée | Heure d'arrivée | HH:MM ou "--:--" si absent |
| 3 | Départ | Heure de départ | HH:MM ou "--:--" si absent |
| 4 | Statut | Badge coloré | Présent/Absent/Retard/Mission/Justifié |

#### 3.3.2 API Call

```javascript
const data = await secretaireApi.getAgentDetail(matricule, selectedMonth);

// Paramètres :
// - matricule : "MAT12345"
// - selectedMonth : "2026-01"

// Réponse attendue :
{
  agent: {
    matricule: "MAT12345",
    nom: "KOUASSI",
    prenoms: "Jean Marc"
  },
  statistiques: {
    jours_travailles: 18,
    absences: 2,
    retards: 3,
    missions: 1
  },
  historique: [
    {
      date: "2026-01-30",
      heure_arrivee: "08:15:00",
      heure_depart: "17:30:00",
      statut: "present"
    },
    // ...
  ]
}
```

#### 3.3.3 Comportement

**Auto-refresh** :
- Se déclenche quand `selectedMonth` change
- Recharge les données via `useEffect([matricule, selectedMonth])`

**Gestion erreurs** :
- Si matricule invalide : redirection vers `/secretaire/agents`
- Si aucune donnée : affiche message "Aucun pointage pour ce mois"

---

### 3.4 Page 4 : SecretaireAbsents (Liste des absents)

**Route** : `/secretaire/absents`
**Fichier** : `src/pages/secretaire/SecretaireAbsents.jsx`
**Rôle** : Liste des agents absents pour une date donnée

#### 3.4.1 Structure de la Page

**En-tête avec Date Selector** :
```
┌─────────────────────────────────────┐
│  Absents (12)                        │
│  [Date: 30/01/2026]                 │
└─────────────────────────────────────┘
```

**DataTable avec 4 colonnes** :

| # | Colonne | Contenu | Largeur |
|---|---------|---------|---------|
| 1 | Agent | Nom complet | 40% |
| 2 | Matricule | Numéro matricule | 25% |
| 3 | Statut | Badge justifié/non justifié | 20% |
| 4 | Actions | Bouton "Voir détail" | 15% |

**Badges de statut** :
- **Justifié** : Badge violet avec texte "Justifié"
- **Non justifié** : Badge rouge avec texte "Non justifié"

#### 3.4.2 API Call

```javascript
const absents = await secretaireApi.getAbsents(selectedDate);

// Paramètre :
// - selectedDate : "2026-01-30"

// Réponse attendue :
[
  {
    id: "uuid",
    agent: {
      matricule: "MAT12345",
      nom: "KOUASSI",
      prenoms: "Jean Marc"
    },
    date: "2026-01-30",
    est_justifie: true
  },
  // ...
]
```

#### 3.4.3 Fonctionnalités

**Sélecteur de date** :
- Input de type `date`
- Par défaut : date du jour
- Change automatiquement les données affichées

**Recherche** :
- Champs : Nom, Prénom, Matricule
- Temps réel
- Affiche nombre de résultats filtrés

**Navigation** :
- Clic sur ligne → `/secretaire/agent/:matricule`
- Bouton "Voir détail" → même destination

---

### 3.5 Page 5 : SecretaireRetards (Liste des retardataires)

**Route** : `/secretaire/retards`
**Fichier** : `src/pages/secretaire/SecretaireRetards.jsx`
**Rôle** : Liste des agents en retard pour une date donnée

#### 3.5.1 Structure de la Page

**En-tête avec Date Selector** :
```
┌─────────────────────────────────────┐
│  Retards (8)                         │
│  [Date: 30/01/2026]                 │
└─────────────────────────────────────┘
```

**DataTable avec 5 colonnes** :

| # | Colonne | Contenu | Format | Largeur |
|---|---------|---------|--------|---------|
| 1 | Agent | Nom complet | Texte | 35% |
| 2 | Matricule | Numéro matricule | Texte | 20% |
| 3 | Heure d'arrivée | Heure de pointage | HH:MM (orange) | 20% |
| 4 | Retard | Durée du retard | "XX min" (badge orange) | 15% |
| 5 | Actions | Bouton "Voir détail" | Bouton | 10% |

#### 3.5.2 API Call

```javascript
const retards = await secretaireApi.getRetards(selectedDate);

// Paramètre :
// - selectedDate : "2026-01-30"

// Réponse attendue :
[
  {
    id: "uuid",
    agent: {
      matricule: "MAT12345",
      nom: "KOUASSI",
      prenoms: "Jean Marc"
    },
    date: "2026-01-30",
    heure_arrivee: "08:25:00",
    duree_retard_minutes: 25
  },
  // ...
]
```

#### 3.5.3 Fonctionnalités

**Affichage du retard** :
- Calcul automatique de la durée
- Badge orange avec texte "XX min"
- Heure d'arrivée en orange pour visibilité

**Recherche** :
- Champs : Nom, Prénom, Matricule
- Temps réel
- Case insensitive

**Tri** :
- Par défaut : tri par durée de retard (du plus long au plus court)
- Sortable sur toutes les colonnes

---

### 3.6 Page 6 : SecretaireMissions (Liste des missions)

**Route** : `/secretaire/missions`
**Fichier** : `src/pages/secretaire/SecretaireMissions.jsx`
**Rôle** : Liste des agents en mission pour une date donnée

#### 3.6.1 Structure de la Page

**En-tête avec Date Selector** :
```
┌─────────────────────────────────────┐
│  Missions (5)                        │
│  [Date: 30/01/2026]                 │
└─────────────────────────────────────┘
```

**DataTable avec 7 colonnes** :

| # | Colonne | Contenu | Format | Largeur |
|---|---------|---------|--------|---------|
| 1 | Agent | Nom complet | Texte | 20% |
| 2 | Matricule | Numéro matricule | Texte | 12% |
| 3 | Objet | Objet de la mission | Texte | 18% |
| 4 | Lieu | Lieu de la mission | Texte | 15% |
| 5 | Période | Dates début - fin | DD/MM/YYYY - DD/MM/YYYY | 15% |
| 6 | N° Ordre | Numéro d'ordre de mission | Badge bleu | 10% |
| 7 | Actions | Bouton "Voir agent" | Bouton | 10% |

#### 3.6.2 API Call

```javascript
const missions = await secretaireApi.getMissions(selectedDate);

// Paramètre :
// - selectedDate : "2026-01-30"

// Réponse attendue :
[
  {
    id: "uuid",
    agent: {
      matricule: "MAT12345",
      nom: "KOUASSI",
      prenoms: "Jean Marc"
    },
    objet: "Formation à Abidjan",
    lieu: "Abidjan, Plateau",
    date_debut: "2026-01-28",
    date_fin: "2026-01-31",
    numero_ordre: "OM/2026/001"
  },
  // ...
]
```

#### 3.6.3 Fonctionnalités

**Recherche étendue** :
- Champs : Nom, Prénom, Matricule, Objet, Lieu
- Permet de trouver une mission par mots-clés
- Temps réel

**Affichage période** :
- Format : "28/01/2026 - 31/01/2026"
- Surbrillance si date sélectionnée dans la période
- Badge bleu pour numéro d'ordre

---

### 3.7 Page 7 : SecretaireJustificatifs (Gestion des justificatifs)

**Route** : `/secretaire/justificatifs`
**Fichier** : `src/pages/secretaire/SecretaireJustificatifs.jsx`
**Rôle** : Soumission et consultation des justificatifs d'absence/retard

#### 3.7.1 Structure de la Page

**En-tête avec Bouton Nouveau** :
```
┌─────────────────────────────────────────────────┐
│  Justificatifs                [+ Nouveau]       │
│  Filtre: [Tous les statuts ▼]                  │
└─────────────────────────────────────────────────┘
```

**Filtre de statut** :
- **Tous les statuts** (par défaut)
- **En attente**
- **Validés**
- **Rejetés**

**DataTable avec 5 colonnes** :

| # | Colonne | Contenu | Format | Largeur |
|---|---------|---------|--------|---------|
| 1 | Agent | Nom + Matricule | Texte double ligne | 25% |
| 2 | Motif | Libellé du motif | Texte | 25% |
| 3 | Période | Dates début - fin | DD/MM/YYYY - DD/MM/YYYY | 20% |
| 4 | Statut | Badge coloré | Badge | 15% |
| 5 | Date création | Date de soumission | DD/MM/YYYY HH:MM | 15% |

**Badges de statut** :
- **En attente** : Badge jaune (#fbbf24)
- **Validé** : Badge vert (#22c55e)
- **Rejeté** : Badge rouge (#ef4444)

#### 3.7.2 Modal de Soumission

**Déclenchement** : Clic sur bouton "+ Nouveau justificatif" (orange #f39323)

**Formulaire avec 6 champs** :

```
┌─────────────────────────────────────────────┐
│  Nouveau Justificatif               [X]     │
├─────────────────────────────────────────────┤
│                                              │
│  Agent * (obligatoire)                      │
│  [Sélectionner un agent ▼]                 │
│                                              │
│  Motif * (obligatoire)                      │
│  [Sélectionner un motif ▼]                 │
│                                              │
│  Date début * (obligatoire)                 │
│  [DD/MM/YYYY]                               │
│                                              │
│  Date fin * (obligatoire)                   │
│  [DD/MM/YYYY]                               │
│                                              │
│  Commentaire (optionnel)                    │
│  [Textarea multi-lignes]                    │
│                                              │
│  Pièce jointe (optionnel)                   │
│  [Choisir un fichier]                       │
│  PDF, JPG ou PNG (max 5 Mo)                │
│                                              │
│  [Annuler]              [Enregistrer]       │
└─────────────────────────────────────────────┘
```

**Champ 1 : Agent** (Dropdown)
- Liste déroulante de tous les agents de la direction
- Affichage : "NOM Prénoms (Matricule)"
- Exemple : "KOUASSI Jean Marc (MAT12345)"
- Source : `secretaireApi.getAgents()`

**Champ 2 : Motif** (Dropdown)
- Liste déroulante des motifs définis par Admin
- Affichage : Libellé du motif
- Exemples : "Maladie", "Congé", "Décès familial", "Accident"
- Source : `adminApi.getMotifs()` ou `secretaireApi.getMotifs()`

**Champ 3 : Date début** (Date input)
- Format : DD/MM/YYYY
- Par défaut : date du jour
- Validation : ne peut pas être dans le futur lointain

**Champ 4 : Date fin** (Date input)
- Format : DD/MM/YYYY
- Par défaut : même date que date début
- Validation : doit être >= date début

**Champ 5 : Commentaire** (Textarea)
- Optionnel
- Multi-lignes (4 lignes)
- Max 500 caractères recommandé
- Placeholder : "Informations complémentaires..."

**Champ 6 : Fichier** (File input)
- Optionnel
- Types acceptés : `.pdf`, `.jpg`, `.jpeg`, `.png`
- Taille max : 5 Mo (5 242 880 octets)
- Message : "PDF, JPG ou PNG (max 5 Mo)"
- Validation client : vérification taille avant upload

#### 3.7.3 API Calls

**Récupération justificatifs** :
```javascript
const justificatifs = await secretaireApi.getJustificatifs();

// Réponse attendue :
[
  {
    id: "uuid",
    agent: {
      matricule: "MAT12345",
      nom: "KOUASSI",
      prenoms: "Jean Marc"
    },
    motif: {
      id: "uuid",
      libelle: "Maladie"
    },
    date_debut: "2026-01-28",
    date_fin: "2026-01-30",
    statut: "en_attente", // ou "valide" ou "rejete"
    commentaire: "Grippe saisonnière",
    fichier_url: "/uploads/justificatifs/abc123.pdf",
    date_creation: "2026-01-30T10:15:00Z"
  },
  // ...
]
```

**Soumission justificatif** :
```javascript
const formData = new FormData();
formData.append('agent_id', agentId);
formData.append('motif_id', motifId);
formData.append('date_debut', '2026-01-28');
formData.append('date_fin', '2026-01-30');
formData.append('commentaire', 'Grippe saisonnière');
formData.append('fichier', fileObject); // File object from input

await secretaireApi.createJustificatif(formData);

// Requête HTTP :
// POST /api/secretaire/justificatifs
// Content-Type: multipart/form-data
// Authorization: Bearer <token>
```

**Récupération motifs** :
```javascript
const motifs = await secretaireApi.getMotifs();

// Réponse attendue :
[
  {
    id: "uuid",
    libelle: "Maladie",
    code: "MAL",
    actif: true
  },
  {
    id: "uuid",
    libelle: "Congé",
    code: "CONG",
    actif: true
  },
  // ...
]
```

#### 3.7.4 Fonctionnalités

**Filtrage par statut** :
- Utilise `useMemo()` pour filtrage côté client
- Performant (pas de re-render inutile)
- Code :
```javascript
const justificatifsFiltres = useMemo(() => {
  if (statutFiltre === 'tous') return justificatifs;
  return justificatifs.filter(j => j.statut === statutFiltre);
}, [justificatifs, statutFiltre]);
```

**Recherche** :
- Champs : Nom agent, Matricule agent, Motif
- Temps réel
- Case insensitive

**Pagination** :
- 15 justificatifs par page
- Navigation Précédent/Suivant

**Gestion fichiers** :
- Upload via FormData (multipart/form-data)
- Validation côté client : type + taille
- Stockage serveur avec URL retournée
- Pas de preview côté Secrétaire (visible côté RH)

**Workflow** :
1. Secrétaire soumet → Statut = **en_attente** (jaune)
2. RH valide → Statut = **valide** (vert) ✅
3. RH rejette → Statut = **rejete** (rouge) ❌

**Pas de modification/suppression** :
- Une fois soumis, le Secrétaire ne peut plus modifier
- Seul RH peut changer le statut
- Pas de bouton "Éditer" ou "Supprimer"

#### 3.7.5 Validations Formulaire

**Champs obligatoires** :
- Agent (required)
- Motif (required)
- Date début (required)
- Date fin (required)

**Validations métier** :
- Date fin >= Date début
- Dates dans une plage raisonnable (pas trop anciennes, pas futures)
- Fichier <= 5 Mo
- Format fichier : PDF, JPG, PNG uniquement

**Messages d'erreur** :
- "Veuillez sélectionner un agent"
- "Veuillez sélectionner un motif"
- "La date de fin doit être postérieure ou égale à la date de début"
- "Le fichier ne doit pas dépasser 5 Mo"
- "Format de fichier non accepté (PDF, JPG ou PNG uniquement)"

---

## 4. API et Endpoints

### 4.1 secretaireApi - Vue d'Ensemble

**Localisation** : `src/services/api.js` (lignes 513-546)

**9 méthodes disponibles** :

| # | Méthode | Endpoint | HTTP | Rôle |
|---|---------|----------|------|------|
| 1 | `getStats` | `/api/secretaire/stats` | GET | Statistiques par période |
| 2 | `getAgents` | `/api/secretaire/agents` | GET | Liste agents |
| 3 | `getAgent` | `/api/secretaire/agent/:matricule` | GET | Détail agent (non utilisé) |
| 4 | `getRetards` | `/api/secretaire/retards` | GET | Liste retards |
| 5 | `getAbsents` | `/api/secretaire/absents` | GET | Liste absents |
| 6 | `getMissions` | `/api/secretaire/missions` | GET | Liste missions |
| 7 | `getJustificatifs` | `/api/secretaire/justificatifs` | GET | Liste justificatifs |
| 8 | `createJustificatif` | `/api/secretaire/justificatifs` | POST | Soumission justificatif |
| 9 | `getMotifs` | `/api/secretaire/motifs` | GET | Liste motifs disponibles |

### 4.2 Détail des Endpoints

#### 4.2.1 GET /api/secretaire/stats

**Description** : Récupère les statistiques de la direction pour une période donnée

**Paramètres Query** :
```
?periode=jour&date=2026-01-30
?periode=semaine&semaine=2026-W05
?periode=mois&mois=2026-01
?periode=annee&annee=2026
?periode=custom&date_debut=2026-01-01&date_fin=2026-01-31
```

**Réponse 200 OK** :
```json
{
  "total_agents": 142,
  "presents": 128,
  "absents": 8,
  "retards": 6
}
```

**Filtrage backend** : Données limitées à la `direction_id` du JWT

---

#### 4.2.2 GET /api/secretaire/agents

**Description** : Récupère la liste de tous les agents de la direction

**Paramètres Query** :
```
?date=2026-01-30 (optionnel, défaut = aujourd'hui)
```

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "matricule": "MAT12345",
    "nom": "KOUASSI",
    "prenoms": "Jean Marc",
    "nbr_absences": 2,
    "nbr_retards": 5,
    "date": "2026-01-30",
    "heure_arrivee": "08:15:00",
    "heure_depart": "17:30:00",
    "statut": "present"
  },
  // ...
]
```

**Usage** :
- Page Agents (liste complète)
- Dashboard (10 premiers)
- Dropdown sélection agent (justificatifs)

---

#### 4.2.3 GET /api/secretaire/agent/:matricule

**Description** : Récupère le détail d'un agent avec historique mensuel

**Paramètres** :
- **Path** : `:matricule` - Matricule de l'agent
- **Query** : `?mois=2026-01` - Mois à afficher

**Endpoint complet** : `/api/secretaire/agent/MAT12345?mois=2026-01`

**Réponse 200 OK** :
```json
{
  "agent": {
    "matricule": "MAT12345",
    "nom": "KOUASSI",
    "prenoms": "Jean Marc",
    "direction": {
      "id": "uuid",
      "nom": "Direction des Ressources Humaines",
      "code": "DRH"
    }
  },
  "statistiques": {
    "jours_travailles": 18,
    "absences": 2,
    "retards": 3,
    "missions": 1
  },
  "historique": [
    {
      "date": "2026-01-30",
      "heure_arrivee": "08:15:00",
      "heure_depart": "17:30:00",
      "statut": "present"
    },
    {
      "date": "2026-01-29",
      "heure_arrivee": null,
      "heure_depart": null,
      "statut": "absent"
    },
    // ... tous les jours du mois
  ]
}
```

**Erreur 404** : Agent non trouvé ou pas dans la direction du Secrétaire

---

#### 4.2.4 GET /api/secretaire/retards

**Description** : Récupère la liste des agents en retard pour une date donnée

**Paramètres Query** :
```
?date=2026-01-30 (optionnel, défaut = aujourd'hui)
```

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "agent": {
      "matricule": "MAT12345",
      "nom": "KOUASSI",
      "prenoms": "Jean Marc"
    },
    "date": "2026-01-30",
    "heure_arrivee": "08:25:00",
    "heure_normale": "08:00:00",
    "duree_retard_minutes": 25
  },
  // ...
]
```

---

#### 4.2.5 GET /api/secretaire/absents

**Description** : Récupère la liste des agents absents pour une date donnée

**Paramètres Query** :
```
?date=2026-01-30 (optionnel, défaut = aujourd'hui)
```

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "agent": {
      "matricule": "MAT12345",
      "nom": "KOUASSI",
      "prenoms": "Jean Marc"
    },
    "date": "2026-01-30",
    "est_justifie": true,
    "justificatif": {
      "id": "uuid",
      "motif": "Maladie"
    }
  },
  // ...
]
```

---

#### 4.2.6 GET /api/secretaire/missions

**Description** : Récupère la liste des agents en mission pour une date donnée

**Paramètres Query** :
```
?date=2026-01-30 (optionnel, défaut = aujourd'hui)
```

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "agent": {
      "matricule": "MAT12345",
      "nom": "KOUASSI",
      "prenoms": "Jean Marc"
    },
    "objet": "Formation à Abidjan",
    "lieu": "Abidjan, Plateau",
    "date_debut": "2026-01-28",
    "date_fin": "2026-01-31",
    "numero_ordre": "OM/2026/001"
  },
  // ...
]
```

---

#### 4.2.7 GET /api/secretaire/justificatifs

**Description** : Récupère tous les justificatifs de la direction

**Paramètres Query (optionnels)** :
```
?statut=en_attente (filtre par statut)
?agent_id=uuid (filtre par agent)
```

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "agent": {
      "matricule": "MAT12345",
      "nom": "KOUASSI",
      "prenoms": "Jean Marc"
    },
    "motif": {
      "id": "uuid",
      "libelle": "Maladie",
      "code": "MAL"
    },
    "date_debut": "2026-01-28",
    "date_fin": "2026-01-30",
    "statut": "en_attente",
    "commentaire": "Grippe saisonnière",
    "fichier_url": "/uploads/justificatifs/abc123.pdf",
    "date_creation": "2026-01-30T10:15:00Z",
    "soumis_par": {
      "id": "uuid",
      "nom": "Admin Secrétaire"
    }
  },
  // ...
]
```

**Statuts possibles** :
- `en_attente` - En attente de validation RH
- `valide` - Validé par RH
- `rejete` - Rejeté par RH

---

#### 4.2.8 POST /api/secretaire/justificatifs

**Description** : Soumet un nouveau justificatif d'absence/retard

**Content-Type** : `multipart/form-data`

**Body (FormData)** :
```
agent_id: uuid (required)
motif_id: uuid (required)
date_debut: YYYY-MM-DD (required)
date_fin: YYYY-MM-DD (required)
commentaire: string (optional)
fichier: File (optional, max 5MB, PDF/JPG/PNG)
```

**Exemple avec JavaScript** :
```javascript
const formData = new FormData();
formData.append('agent_id', 'uuid-agent');
formData.append('motif_id', 'uuid-motif');
formData.append('date_debut', '2026-01-28');
formData.append('date_fin', '2026-01-30');
formData.append('commentaire', 'Grippe saisonnière');
formData.append('fichier', fileObject); // File from <input type="file">

const result = await secretaireApi.createJustificatif(formData);
```

**Réponse 201 Created** :
```json
{
  "id": "uuid",
  "agent": {
    "matricule": "MAT12345",
    "nom": "KOUASSI",
    "prenoms": "Jean Marc"
  },
  "motif": {
    "id": "uuid",
    "libelle": "Maladie"
  },
  "date_debut": "2026-01-28",
  "date_fin": "2026-01-30",
  "statut": "en_attente",
  "commentaire": "Grippe saisonnière",
  "fichier_url": "/uploads/justificatifs/abc123.pdf",
  "date_creation": "2026-01-30T10:15:00Z",
  "soumis_par": {
    "id": "uuid-secretaire",
    "nom": "Secrétaire Direction"
  }
}
```

**Erreurs possibles** :
- **400 Bad Request** : Champs manquants ou invalides
- **413 Payload Too Large** : Fichier > 5 Mo
- **415 Unsupported Media Type** : Format fichier non accepté
- **422 Unprocessable Entity** : Date fin < Date début

---

#### 4.2.9 GET /api/secretaire/motifs

**Description** : Récupère la liste des motifs de justification disponibles

**Réponse 200 OK** :
```json
[
  {
    "id": "uuid",
    "libelle": "Maladie",
    "code": "MAL",
    "actif": true
  },
  {
    "id": "uuid",
    "libelle": "Congé",
    "code": "CONG",
    "actif": true
  },
  {
    "id": "uuid",
    "libelle": "Décès familial",
    "code": "DECES",
    "actif": true
  },
  // ...
]
```

**Usage** : Dropdown de sélection motif dans formulaire justificatif

---

### 4.3 Headers HTTP Standard

Toutes les requêtes incluent :
```
Authorization: Bearer <access_token>
Content-Type: application/json (ou multipart/form-data pour upload)
Accept: application/json
```

Toutes les réponses incluent :
```
Content-Type: application/json
X-Request-ID: uuid
```

### 4.4 Gestion des Erreurs

**Codes d'erreur standard** :

| Code | Signification | Action |
|------|---------------|--------|
| 400 | Bad Request | Afficher message d'erreur spécifique |
| 401 | Unauthorized | Rediriger vers /login |
| 403 | Forbidden | Afficher "Accès refusé" |
| 404 | Not Found | Afficher "Donnée non trouvée" |
| 413 | Payload Too Large | "Fichier trop volumineux (max 5 Mo)" |
| 422 | Validation Error | Afficher erreurs de validation |
| 500 | Server Error | Afficher "Erreur serveur" avec bouton retry |

**Format erreur** :
```json
{
  "error": "MESSAGE_COURT",
  "message": "Message détaillé pour l'utilisateur",
  "details": {
    "field": ["Liste des erreurs pour ce champ"]
  }
}
```

---

## 5. Gestion des Justificatifs

### 5.1 Workflow Complet

```
┌─────────────────────────────────────────────────────────────┐
│                    WORKFLOW JUSTIFICATIFS                    │
└─────────────────────────────────────────────────────────────┘

[1] Secrétaire soumet justificatif
    │
    ├─ Sélectionne agent (dropdown)
    ├─ Sélectionne motif (dropdown)
    ├─ Définit période (date début - date fin)
    ├─ Ajoute commentaire (optionnel)
    ├─ Upload fichier (optionnel, max 5 Mo)
    │
    ▼
[2] Validation formulaire côté client
    │
    ├─ Tous champs obligatoires remplis ?
    ├─ Date fin >= Date début ?
    ├─ Fichier <= 5 Mo et format accepté ?
    │
    ▼ (OK)
[3] POST /api/secretaire/justificatifs
    │
    ├─ Backend vérifie agent appartient à direction Secrétaire
    ├─ Backend stocke fichier si présent
    ├─ Backend crée justificatif avec statut = "en_attente"
    │
    ▼
[4] Justificatif créé (statut: en_attente) 🟡
    │
    ├─ Visible dans liste Secrétaire (badge jaune)
    ├─ Visible dans liste RH (badge jaune)
    ├─ Pas de modification possible par Secrétaire
    │
    ▼
[5] RH consulte justificatif
    │
    ├─ Voit tous les détails
    ├─ Peut télécharger pièce jointe
    ├─ Décide de valider ou rejeter
    │
    ▼
[6a] RH VALIDE                [6b] RH REJETTE
     │                              │
     ├─ PUT /justificatif/uuid     ├─ PUT /justificatif/uuid
     │  { statut: "valide" }       │  { statut: "rejete",
     │                              │    motif_rejet: "..." }
     ▼                              ▼
[7a] Statut = "valide" ✅      [7b] Statut = "rejete" ❌
     │                              │
     ├─ Badge vert                  ├─ Badge rouge
     ├─ Absence marquée             ├─ Absence reste non justifiée
     │  comme justifiée             │
     │                              │
     ▼                              ▼
[8] Workflow terminé           [8] Workflow terminé
```

### 5.2 Rôles et Permissions

| Action | Secrétaire | RH | Directeur | Admin |
|--------|-----------|-----|-----------|-------|
| **Soumettre** justificatif | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| **Consulter** justificatifs | ✅ Direction | ✅ Toutes directions | ✅ Direction | ❌ Non |
| **Valider** justificatif | ❌ Non | ✅ Oui | ❌ Non | ❌ Non |
| **Rejeter** justificatif | ❌ Non | ✅ Oui | ❌ Non | ❌ Non |
| **Modifier** justificatif | ❌ Non | ❌ Non | ❌ Non | ❌ Non |
| **Supprimer** justificatif | ❌ Non | ✅ Oui | ❌ Non | ❌ Non |

**Note** : Une fois soumis, un justificatif ne peut plus être modifié. Seul le statut peut changer (par RH uniquement).

### 5.3 États du Justificatif

```
┌─────────────────────────────────────────────┐
│            MACHINE À ÉTATS                   │
└─────────────────────────────────────────────┘

             [Création]
                 │
                 ▼
        ┌────────────────┐
        │   en_attente   │  🟡 Badge jaune
        │  (initial)     │
        └────────────────┘
                 │
         RH valide ou rejette
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
┌──────────────┐  ┌──────────────┐
│   valide     │  │   rejete     │
│ (final) ✅   │  │ (final) ❌   │
└──────────────┘  └──────────────┘
   Badge vert        Badge rouge

[États finaux : pas de retour possible]
```

### 5.4 Upload de Fichiers

**Spécifications techniques** :

| Paramètre | Valeur |
|-----------|--------|
| **Types acceptés** | `.pdf`, `.jpg`, `.jpeg`, `.png` |
| **Taille max** | 5 Mo (5 242 880 octets) |
| **Validation** | Client + Serveur (double vérification) |
| **Méthode HTTP** | POST avec `Content-Type: multipart/form-data` |
| **Champ FormData** | `fichier` |
| **Stockage serveur** | `/uploads/justificatifs/` |
| **Accès fichier** | Via URL retournée : `fichier_url` |

**Code exemple** :
```javascript
// Validation côté client
const validateFile = (file) => {
  // Vérifier existence
  if (!file) return { valid: true }; // Optionnel

  // Vérifier taille
  const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo
  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: "Le fichier ne doit pas dépasser 5 Mo"
    };
  }

  // Vérifier type
  const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Format non accepté (PDF, JPG ou PNG uniquement)"
    };
  }

  return { valid: true };
};

// Upload
const handleSubmit = async () => {
  const validation = validateFile(formData.fichier);
  if (!validation.valid) {
    alert(validation.error);
    return;
  }

  const data = new FormData();
  data.append('agent_id', formData.agent_id);
  data.append('motif_id', formData.motif_id);
  data.append('date_debut', formData.date_debut);
  data.append('date_fin', formData.date_fin);
  if (formData.commentaire) {
    data.append('commentaire', formData.commentaire);
  }
  if (formData.fichier) {
    data.append('fichier', formData.fichier);
  }

  await secretaireApi.createJustificatif(data);
};
```

### 5.5 Filtrage et Recherche

**Filtres disponibles** :

1. **Filtre par statut** (dropdown) :
   - Tous les statuts (défaut)
   - En attente
   - Validés
   - Rejetés

2. **Recherche textuelle** (champ texte) :
   - Nom agent
   - Prénom agent
   - Matricule agent
   - Libellé motif

**Implémentation** :
```javascript
// Filtrage par statut (useMemo pour performance)
const justificatifsFiltres = useMemo(() => {
  if (statutFiltre === 'tous') return justificatifs;
  return justificatifs.filter(j => j.statut === statutFiltre);
}, [justificatifs, statutFiltre]);

// Recherche textuelle
const justificatifsAffiches = justificatifsFiltres.filter(j => {
  const searchLower = searchTerm.toLowerCase();
  return (
    j.agent.nom.toLowerCase().includes(searchLower) ||
    j.agent.prenoms.toLowerCase().includes(searchLower) ||
    j.agent.matricule.toLowerCase().includes(searchLower) ||
    j.motif.libelle.toLowerCase().includes(searchLower)
  );
});
```

---

## 6. Permissions et Restrictions

### 6.1 Permissions Secrétaire

**Définies dans** : `src/utils/constants.js` (lignes 82-112)

```javascript
const PERMISSIONS = {
  // Permissions Secrétaire
  VIEW_DIRECTION_STATS: [ROLES.DG, ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.ADMIN],
  VIEW_OWN_DIRECTION_ONLY: [ROLES.DIRECTEUR, ROLES.SECRETAIRE],
  SUBMIT_JUSTIFICATIFS: [ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.RH],
  VIEW_JUSTIFICATIFS: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE],

  // Permissions NON accordées
  VALIDATE_JUSTIFICATIFS: [ROLES.RH], // RH uniquement
  MANAGE_USERS: [ROLES.ADMIN], // Admin uniquement
  VIEW_ALL_DIRECTIONS: [ROLES.DG, ROLES.RH, ROLES.ADMIN], // Secrétaire exclu
  EXPORT_DATA: [ROLES.RH, ROLES.ADMIN], // Secrétaire exclu
  MANAGE_SYSTEM: [ROLES.ADMIN], // Admin uniquement
};
```

### 6.2 Restrictions d'Accès

**Pages accessibles** : 7 pages Secrétaire uniquement

| Page | Accessible ? |
|------|--------------|
| `/secretaire/*` | ✅ Oui (7 pages) |
| `/admin/*` | ❌ Non |
| `/dg/*` | ❌ Non |
| `/rh/*` | ❌ Non |
| `/directeur/*` | ❌ Non |
| `/vigile/*` | ❌ Non |

**Données visibles** :
- ✅ Agents de SA direction uniquement
- ❌ Agents d'autres directions
- ✅ Statistiques de SA direction uniquement
- ❌ Statistiques globales (toutes directions)
- ✅ Justificatifs de SA direction uniquement
- ❌ Justificatifs d'autres directions

**Actions autorisées** :
- ✅ Consulter agents, absents, retards, missions
- ✅ Soumettre justificatifs
- ✅ Voir détail agent (historique)
- ❌ Valider/rejeter justificatifs
- ❌ Modifier/supprimer justificatifs
- ❌ Gérer utilisateurs
- ❌ Configurer système
- ❌ Exporter données

### 6.3 Filtrage Backend (Direction)

**Mécanisme** :

1. **JWT contient** : `direction_id` du Secrétaire
2. **Backend extrait** : `direction_id` du token
3. **Backend filtre** : Toutes les requêtes SQL par `direction_id`

**Exemple SQL** :
```sql
-- Requête backend pour getAgents()
SELECT a.*
FROM agents a
INNER JOIN users u ON u.agent_id = a.id
WHERE u.direction_id = :direction_id_from_jwt
ORDER BY a.nom, a.prenoms;

-- Requête backend pour getStats()
SELECT
  COUNT(*) as total_agents,
  SUM(CASE WHEN p.heure_arrivee IS NOT NULL THEN 1 ELSE 0 END) as presents,
  SUM(CASE WHEN p.heure_arrivee IS NULL THEN 1 ELSE 0 END) as absents,
  SUM(CASE WHEN p.est_retard = true THEN 1 ELSE 0 END) as retards
FROM agents a
LEFT JOIN pointages p ON p.agent_id = a.id AND p.date = :date
WHERE a.direction_id = :direction_id_from_jwt;
```

**Sécurité** :
- Pas de contournement possible côté client
- Vérification stricte du `direction_id` à chaque requête
- Logs d'accès pour audit

### 6.4 Protection des Routes

**ProtectedRoute Component** (strict mode) :

```jsx
// Route Secrétaire (strict)
<ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
  <SecretaireDashboard />
</ProtectedRoute>

// Admin NE PEUT PAS accéder (contrairement aux routes Directeur)
// Seuls les utilisateurs avec role = "secretaire" peuvent accéder
```

**Différence avec routes Directeur** :
- Routes Directeur : `allowedRoles={[ROLES.DIRECTEUR, ROLES.ADMIN]}`
- Routes Secrétaire : `allowedRoles={[ROLES.SECRETAIRE]}` (strict)

**Redirections** :
- Si non authentifié → `/login`
- Si mauvais rôle → Route par défaut du rôle actuel
- Si token expiré → `/login` après tentative refresh

---

## 7. Navigation et Menu

### 7.1 Configuration Menu

**Définition** : `src/utils/constants.js` (lignes 160-167)

```javascript
[ROLES.SECRETAIRE]: [
  {
    id: 'dashboard',
    path: ROUTES.SECRETAIRE_DASHBOARD, // '/secretaire'
    label: 'Tableau de bord',
    icon: 'LayoutDashboard'
  },
  {
    id: 'agents',
    path: ROUTES.SECRETAIRE_AGENTS, // '/secretaire/agents'
    label: 'Agents',
    icon: 'Users'
  },
  {
    id: 'absents',
    path: ROUTES.SECRETAIRE_ABSENTS, // '/secretaire/absents'
    label: 'Absents',
    icon: 'UserX'
  },
  {
    id: 'retards',
    path: ROUTES.SECRETAIRE_RETARDS, // '/secretaire/retards'
    label: 'Retards',
    icon: 'AlarmClock'
  },
  {
    id: 'missions',
    path: ROUTES.SECRETAIRE_MISSIONS, // '/secretaire/missions'
    label: 'Missions',
    icon: 'Briefcase'
  },
  {
    id: 'justificatifs',
    path: ROUTES.SECRETAIRE_JUSTIFICATIFS, // '/secretaire/justificatifs'
    label: 'Justificatifs',
    icon: 'FileCheck'
  }
]
```

### 7.2 Routes Définies

**Fichier** : `src/utils/constants.js` (lignes 49-56)

```javascript
// Routes Secrétaire
SECRETAIRE_DASHBOARD: '/secretaire',
SECRETAIRE_AGENTS: '/secretaire/agents',
SECRETAIRE_AGENT_DETAIL: '/secretaire/agent/:matricule',
SECRETAIRE_ABSENTS: '/secretaire/absents',
SECRETAIRE_RETARDS: '/secretaire/retards',
SECRETAIRE_MISSIONS: '/secretaire/missions',
SECRETAIRE_JUSTIFICATIFS: '/secretaire/justificatifs',
```

### 7.3 Mapping Routes → Composants

**Fichier** : `src/routes/index.jsx` (lignes 323-379)

```jsx
// Routes Secrétaire (7 routes protégées)
{
  path: ROUTES.SECRETAIRE_DASHBOARD,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireDashboard />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_AGENTS,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireAgents />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_AGENT_DETAIL,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireAgentDetail />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_ABSENTS,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireAbsents />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_RETARDS,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireRetards />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_MISSIONS,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireMissions />
    </ProtectedRoute>
  )
},
{
  path: ROUTES.SECRETAIRE_JUSTIFICATIFS,
  element: (
    <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
      <SecretaireJustificatifs />
    </ProtectedRoute>
  )
},
```

### 7.4 Redirection par Défaut

**Après connexion** :

```javascript
// src/utils/constants.js
const DEFAULT_ROUTE_BY_ROLE = {
  [ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
  [ROLES.DG]: ROUTES.DG_DASHBOARD,
  [ROLES.RH]: ROUTES.RH_DASHBOARD,
  [ROLES.DIRECTEUR]: ROUTES.DIRECTEUR_DASHBOARD,
  [ROLES.SECRETAIRE]: ROUTES.SECRETAIRE_DASHBOARD, // '/secretaire'
  [ROLES.VIGILE]: ROUTES.VIGILE_SITE,
};
```

**Comportement** :
1. Utilisateur se connecte avec rôle "secretaire"
2. Redirection automatique vers `/secretaire`
3. Affichage du dashboard Secrétaire

### 7.5 Layout et Sidebar

**Component** : `src/components/Layout.jsx`

**Sidebar gauche** :
- Logo + Titre ("DRHAJS Dashboard")
- Menu dynamique (6 items)
- Indicateur page active (fond orange #f39323)
- Icônes Lucide React
- Hover effects

**Header haut** :
- Date du jour (format long FR)
- Nom utilisateur
- Rôle badge ("Secrétaire")
- Direction (nom + code)
- Bouton déconnexion

**Content principal** :
- Zone de contenu scrollable
- Padding responsive
- Background blanc

---

## 8. Différences avec Module Directeur

### 8.1 Comparaison Globale

| Aspect | Directeur | Secrétaire |
|--------|-----------|------------|
| **Nombre de pages** | 7+ | 7 |
| **Portée données** | Direction complète | Direction complète (identique) |
| **Soumission justificatifs** | ✅ Oui | ✅ Oui |
| **Validation justificatifs** | ❌ Non | ❌ Non (identique) |
| **Page Statistiques dédiée** | ✅ Oui | ❌ Non |
| **Page Rapports** | ✅ Oui | ❌ Non |
| **Page Pointages bruts** | ✅ Oui | ❌ Non |
| **Dashboard auto-refresh** | ✅ Oui (30s) | ❌ Non |
| **Nombre méthodes API** | 15+ | 9 |
| **Protection route Admin** | ✅ Admin peut accéder | ❌ Admin NE peut PAS accéder |

### 8.2 Différences Fonctionnelles Clés

**1. Pages exclusives Directeur** :
- `/directeur/statistiques` - Graphiques et analyses avancées
- `/directeur/rapports` - Rapports PDF/Excel
- `/directeur/pointages` - Vue brute des pointages

**2. Dashboard** :

| Fonctionnalité | Directeur | Secrétaire |
|----------------|-----------|------------|
| Stats cards | 6 cards | 4 cards |
| Graphiques | Donut + Bars | Aucun |
| Auto-refresh | 30 secondes | Manuel uniquement |
| Top 5 directions | ✅ Oui | ❌ Non (N/A) |
| Tableau récent | 10 agents | 10 agents (identique) |

**3. Agent Detail** :

| Colonne | Directeur | Secrétaire |
|---------|-----------|------------|
| Date | ✅ | ✅ |
| Arrivée | ✅ | ✅ |
| Départ | ✅ | ✅ |
| Total heures | ✅ | ❌ |
| Pause | ✅ | ❌ |
| Retour | ✅ | ❌ |
| Statut | ✅ | ✅ |

**4. Justificatifs** :

| Fonctionnalité | Directeur | Secrétaire |
|----------------|-----------|------------|
| Soumettre | ✅ | ✅ (identique) |
| Consulter | ✅ | ✅ (identique) |
| Valider | ❌ | ❌ (identique) |
| Upload fichier | ✅ | ✅ (identique) |
| Filtrer par statut | ✅ | ✅ (identique) |

### 8.3 Différences API

**Directeur a en plus** :
- `directeurApi.getStatistiques()` - Stats avancées
- `directeurApi.getPointages()` - Pointages bruts
- `directeurApi.exportRapport()` - Export rapports
- `directeurApi.getGraphiques()` - Données graphiques

**Secrétaire a en exclusivité** :
- Aucune méthode exclusive (subset de Directeur + RH)

**Méthodes communes** :
- `getStats()` - Statistiques basiques
- `getAgents()` - Liste agents
- `getAbsents()` - Liste absents
- `getRetards()` - Liste retards
- `getMissions()` - Liste missions
- `getJustificatifs()` - Liste justificatifs
- `createJustificatif()` - Soumission justificatif

### 8.4 Différences UX/UI

**Couleurs principales** :

| Rôle | Couleur primaire | Hex | Utilisation |
|------|------------------|-----|-------------|
| Directeur | Vert foncé | #1e3a2e | Sidebar active, badges |
| Secrétaire | Vert foncé | #49655a | Sidebar active, badges |

**Navigation** :

| Aspect | Directeur | Secrétaire |
|--------|-----------|------------|
| Items menu | 7+ | 6 |
| Sous-menus | Parfois | Non |
| Icônes | Lucide React | Lucide React (identique) |

**Dashboard layout** :

| Section | Directeur | Secrétaire |
|---------|-----------|------------|
| Stats cards | 2 lignes (6 cards) | 1 ligne (4 cards) |
| Graphiques | Oui (2-3 graphs) | Non |
| Quick actions | Oui (4 cards) | Oui (4 cards identique) |
| Tableau | Oui (10 agents) | Oui (10 agents identique) |

### 8.5 Recommandations

**Pourquoi deux modules si similaires ?**

1. **Séparation des responsabilités** :
   - Directeur = Rôle décisionnel
   - Secrétaire = Rôle administratif

2. **Évolution future** :
   - Possibilité d'ajouter fonctionnalités spécifiques Secrétaire
   - Exemple : Gestion agenda, notes internes, etc.

3. **Sécurité** :
   - Logs séparés par rôle
   - Audit trail distinct
   - Permissions granulaires

**Optimisation possible** :
- Fusionner les API communes dans un `directionApi` partagé
- Partager composants DataTable
- Utiliser HOC pour les pages similaires

---

## 9. Fonctionnalités Avancées

### 9.1 Recherche et Filtrage

**Recherche globale** :
- Disponible sur toutes les pages avec liste (Agents, Absents, Retards, Missions, Justificatifs)
- Case insensitive
- Recherche multi-champs simultanée
- Temps réel (pas de bouton "Rechercher")

**Exemple implémentation** :
```javascript
const [searchTerm, setSearchTerm] = useState('');

const filteredData = data.filter(item => {
  const search = searchTerm.toLowerCase();
  return (
    item.agent.nom.toLowerCase().includes(search) ||
    item.agent.prenoms.toLowerCase().includes(search) ||
    item.agent.matricule.toLowerCase().includes(search)
  );
});
```

**Filtres avancés** :
- **Par statut** (Justificatifs) : en_attente, valide, rejete
- **Par période** (Dashboard) : jour, semaine, mois, année, custom
- **Par date** (Absents, Retards, Missions) : sélecteur date

### 9.2 Tri des Tableaux

**Fonctionnalités** :
- Clic sur en-tête colonne pour trier
- Tri ascendant/descendant toggle
- Indicateur visuel : ▲▼
- Multi-type : alphabétique, numérique, date

**Exemple implémentation** :
```javascript
const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

const sortedData = useMemo(() => {
  if (!sortConfig.key) return data;

  return [...data].sort((a, b) => {
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
}, [data, sortConfig]);

const handleSort = (key) => {
  setSortConfig(prev => ({
    key,
    direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
  }));
};
```

### 9.3 Pagination

**Configuration** :
- Items par page : 15 (configurable)
- Boutons Précédent/Suivant
- Indicateur : "Page X sur Y"
- Désactivation boutons si première/dernière page

**Composant réutilisable** :
```javascript
const Pagination = ({ currentPage, totalPages, onPageChange }) => (
  <div className="flex items-center justify-between mt-4">
    <button
      onClick={() => onPageChange(currentPage - 1)}
      disabled={currentPage === 1}
      className="px-4 py-2 bg-[#49655a] text-white rounded disabled:opacity-50"
    >
      Précédent
    </button>

    <span className="text-gray-600">
      Page {currentPage} sur {totalPages}
    </span>

    <button
      onClick={() => onPageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      className="px-4 py-2 bg-[#49655a] text-white rounded disabled:opacity-50"
    >
      Suivant
    </button>
  </div>
);
```

### 9.4 États d'Affichage

**4 états gérés** :

1. **Loading** (Chargement)
```jsx
{loading && <LoadingScreen />}
```

2. **Error** (Erreur)
```jsx
{error && (
  <ErrorMessage
    message={error}
    onRetry={fetchData}
  />
)}
```

3. **Empty** (Pas de données)
```jsx
{!loading && !error && data.length === 0 && (
  <div className="text-center py-8 text-gray-500">
    Aucune donnée disponible
  </div>
)}
```

4. **Success** (Données affichées)
```jsx
{!loading && !error && data.length > 0 && (
  <DataTable data={data} />
)}
```

### 9.5 Responsive Design

**Breakpoints Tailwind CSS** :

| Breakpoint | Largeur | Adaptation |
|------------|---------|------------|
| `sm:` | 640px | Sidebar collapse, stacked cards |
| `md:` | 768px | 2-column grid |
| `lg:` | 1024px | 3-column grid, full sidebar |
| `xl:` | 1280px | 4-column grid |

**Adaptations mobiles** :
- Sidebar → Hamburger menu
- Tableaux → Scroll horizontal
- Cards → Stacked vertical
- Formulaires → Full width

---

## 10. Spécifications Techniques

### 10.1 Technologies Utilisées

**Frontend** :
- React 19.2.0
- React Router 7.12.0 (navigation)
- Tailwind CSS 4.1.18 (styles)
- Lucide React (icônes)
- date-fns (manipulation dates)

**Build** :
- Vite 7.2.4
- ESLint (linting)
- PostCSS (CSS processing)

**Backend API** :
- Base URL : `https://api-pointage.stats.ci`
- Format : REST JSON
- Authentification : JWT Bearer Token

### 10.2 Structure de Projet

```
src/
├── pages/
│   └── secretaire/           # 7 pages Secrétaire
│       ├── SecretaireDashboard.jsx
│       ├── SecretaireAgents.jsx
│       ├── SecretaireAgentDetail.jsx
│       ├── SecretaireAbsents.jsx
│       ├── SecretaireRetards.jsx
│       ├── SecretaireMissions.jsx
│       └── SecretaireJustificatifs.jsx
│
├── components/
│   ├── common/
│   │   ├── Layout.jsx         # Layout principal avec sidebar
│   │   ├── ProtectedRoute.jsx # Protection routes
│   │   ├── LoadingScreen.jsx  # Écran chargement
│   │   ├── ErrorMessage.jsx   # Affichage erreurs
│   │   └── DataTable.jsx      # Tableau réutilisable
│   │
│   └── secretaire/
│       ├── PeriodSelector.jsx  # Sélecteur période
│       ├── DateSelector.jsx    # Sélecteur date
│       └── StatsCard.jsx       # Carte statistique
│
├── services/
│   ├── api.js                 # secretaireApi (9 méthodes)
│   ├── auth.js                # Authentification
│   └── storage.js             # LocalStorage wrapper
│
├── contexts/
│   └── AuthContext.jsx        # Context authentification
│
├── routes/
│   └── index.jsx              # Configuration routes
│
└── utils/
    ├── constants.js           # Constantes (routes, rôles, permissions, menu)
    ├── helpers.js             # Fonctions utilitaires
    └── formatters.js          # Formatage dates, nombres
```

### 10.3 Performance

**Optimisations** :

1. **useMemo** pour listes filtrées
```javascript
const filteredList = useMemo(() => {
  return data.filter(/* ... */);
}, [data, filters]);
```

2. **Promise.all** pour requêtes parallèles
```javascript
const [stats, agents] = await Promise.all([
  secretaireApi.getStats(),
  secretaireApi.getAgents()
]);
```

3. **Lazy loading** des composants
```javascript
const SecretaireDashboard = lazy(() => import('./pages/secretaire/SecretaireDashboard'));
```

4. **Debounce** sur recherche (recommandé)
```javascript
const debouncedSearch = useDebounce(searchTerm, 300);
```

### 10.4 Sécurité

**Mesures implémentées** :

1. **JWT avec expiration courte** : 15 minutes
2. **Refresh token rotation** : 7 jours
3. **HTTPS uniquement** : Force TLS 1.2+
4. **Protection CSRF** : Token dans header
5. **Validation backend** : Double vérification direction_id
6. **Audit trail** : Logs de toutes les actions
7. **Rate limiting** : API throttling
8. **File upload validation** : Type + taille
9. **XSS protection** : Sanitization React

**Recommandations futures** :
- Migrer tokens vers httpOnly cookies
- Implémenter Content Security Policy (CSP)
- Ajouter 2FA pour rôles sensibles
- Chiffrer fichiers uploadés at-rest

### 10.5 Accessibilité (A11y)

**Standards** :
- WCAG 2.1 Level AA
- ARIA labels sur inputs
- Navigation clavier complète
- Contraste couleurs >= 4.5:1
- Focus visible sur éléments interactifs

**Améliorations possibles** :
- Screen reader announcements
- Skip navigation links
- High contrast mode
- Font size ajustable

### 10.6 Internationalisation (i18n)

**État actuel** : Français uniquement

**Préparation future** :
- Utiliser `react-i18next`
- Fichiers de traduction : `fr.json`, `en.json`
- Dates formatées avec `Intl.DateTimeFormat`
- Nombres formatés avec `Intl.NumberFormat`

---

## Annexe A : Codes d'Erreur API

| Code | Type | Message | Action UI |
|------|------|---------|-----------|
| 200 | Success | OK | Afficher données |
| 201 | Success | Created | Afficher succès + rediriger |
| 400 | Client Error | Bad Request | Afficher erreur spécifique |
| 401 | Auth Error | Unauthorized | Rediriger vers /login |
| 403 | Auth Error | Forbidden | Afficher "Accès refusé" |
| 404 | Client Error | Not Found | Afficher "Donnée non trouvée" |
| 413 | Client Error | Payload Too Large | "Fichier trop volumineux" |
| 422 | Validation Error | Unprocessable Entity | Afficher erreurs de validation |
| 500 | Server Error | Internal Server Error | "Erreur serveur" + bouton retry |
| 503 | Server Error | Service Unavailable | "Service temporairement indisponible" |

---

## Annexe B : Format des Données

### Date et Heure

**Formats backend** :
- Date : `YYYY-MM-DD` (ISO 8601)
- DateTime : `YYYY-MM-DDTHH:MM:SSZ` (ISO 8601 UTC)
- Heure : `HH:MM:SS` (24h)

**Formats frontend** :
- Date affichée : `DD/MM/YYYY`
- DateTime affiché : `DD/MM/YYYY HH:MM`
- Heure affichée : `HH:MM`

**Librairie** : `date-fns`

```javascript
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

// Backend → Frontend
const displayDate = format(parseISO('2026-01-30'), 'dd/MM/yyyy', { locale: fr });
// "30/01/2026"

// Frontend → Backend
const apiDate = format(new Date(), 'yyyy-MM-dd');
// "2026-01-30"
```

### Badges de Statut

**Mapping couleurs** :

```javascript
const STATUS_BADGES = {
  // Pointages
  present: { label: 'Présent', color: 'bg-green-500', textColor: 'text-white' },
  absent: { label: 'Absent', color: 'bg-red-500', textColor: 'text-white' },
  retard: { label: 'Retard', color: 'bg-orange-500', textColor: 'text-white' },
  mission: { label: 'Mission', color: 'bg-blue-500', textColor: 'text-white' },
  justifie: { label: 'Justifié', color: 'bg-purple-500', textColor: 'text-white' },

  // Justificatifs
  en_attente: { label: 'En attente', color: 'bg-yellow-400', textColor: 'text-gray-900' },
  valide: { label: 'Validé', color: 'bg-green-500', textColor: 'text-white' },
  rejete: { label: 'Rejeté', color: 'bg-red-500', textColor: 'text-white' },
};
```

---

## Annexe C : Checklist de Test

### Tests Fonctionnels

**Dashboard** :
- [ ] Affichage stats correct (4 cards)
- [ ] Changement période met à jour stats
- [ ] Sélecteur période fonctionne (jour, semaine, mois, custom)
- [ ] Cartes quick actions redirigent correctement
- [ ] Tableau agents affiche 10 premiers
- [ ] Clic sur agent → redirection vers détail

**Agents** :
- [ ] Liste complète affichée
- [ ] Recherche fonctionne (nom, prénom, matricule)
- [ ] Tri par colonne fonctionne
- [ ] Pagination fonctionne (15 par page)
- [ ] Clic ligne → détail agent

**Agent Detail** :
- [ ] Affichage infos agent
- [ ] Sélecteur mois change historique
- [ ] Stats mensuelles correctes (4 cards)
- [ ] Historique pointages complet (tous jours du mois)
- [ ] Bouton retour fonctionne

**Absents** :
- [ ] Liste absents pour date sélectionnée
- [ ] Sélecteur date change données
- [ ] Badge "Justifié" / "Non justifié" correct
- [ ] Recherche fonctionne
- [ ] Navigation vers détail agent

**Retards** :
- [ ] Liste retards pour date sélectionnée
- [ ] Heure arrivée en orange
- [ ] Durée retard affichée (badge orange)
- [ ] Tri par durée retard par défaut
- [ ] Recherche fonctionne

**Missions** :
- [ ] Liste missions pour date sélectionnée
- [ ] 7 colonnes affichées correctement
- [ ] Période format "DD/MM/YYYY - DD/MM/YYYY"
- [ ] Numéro ordre en badge bleu
- [ ] Recherche multi-champs (nom, objet, lieu)

**Justificatifs** :
- [ ] Liste justificatifs direction
- [ ] Bouton "+ Nouveau" ouvre modal
- [ ] Formulaire : 6 champs fonctionnels
- [ ] Dropdown agent liste tous agents
- [ ] Dropdown motif liste motifs actifs
- [ ] Validation dates (fin >= début)
- [ ] Upload fichier (PDF, JPG, PNG, max 5 Mo)
- [ ] Validation taille fichier
- [ ] Soumission crée justificatif statut "en_attente"
- [ ] Filtre statut fonctionne
- [ ] Recherche fonctionne
- [ ] Badges statut corrects (jaune, vert, rouge)

### Tests de Sécurité

**Authentification** :
- [ ] Accès pages requiert connexion
- [ ] Redirection /login si non authentifié
- [ ] Token expiré → refresh automatique
- [ ] Refresh échoue → redirection /login

**Autorisation** :
- [ ] Seul rôle Secrétaire peut accéder
- [ ] Admin NE PEUT PAS accéder routes Secrétaire
- [ ] Autres rôles redirigés vers leur dashboard

**Données** :
- [ ] Seuls agents de MA direction visibles
- [ ] Impossible voir agents autres directions
- [ ] API retourne uniquement données direction
- [ ] Modification URL ne contourne pas filtres

### Tests de Performance

- [ ] Chargement page < 2 secondes
- [ ] Recherche temps réel réactive
- [ ] Pagination fluide (pas de lag)
- [ ] Upload fichier < 5 Mo instant
- [ ] Pas de memory leak (navigation répétée)

### Tests Cross-Browser

- [ ] Chrome (dernière version)
- [ ] Firefox (dernière version)
- [ ] Safari (dernière version)
- [ ] Edge (dernière version)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## Changelog

### Version 1.0.0 (30 janvier 2026)
- ✅ Spécification initiale complète
- ✅ 7 pages documentées en détail
- ✅ 9 méthodes API spécifiées
- ✅ Workflow justificatifs complet
- ✅ Permissions et restrictions définies
- ✅ Comparaison avec module Directeur
- ✅ Annexes techniques (tests, erreurs, formats)

---

**Fin de la spécification MODULE_SECRETAIRE.md**

*Document créé le 30 janvier 2026 par expert en sécurité et architecture logicielle*
*Basé sur l'analyse complète du module Secrétaire du projet DRHAJS Dashboard*
*Version : 1.0.0*
