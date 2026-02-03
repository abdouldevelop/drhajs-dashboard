# MODULE DG (DIRECTEUR GÉNÉRAL) - DRHAJS Dashboard

**Version** : 1.0.0
**Date de création** : 30 janvier 2026
**Auteur** : Expert en sécurité et architecture logicielle
**Basé sur** : Analyse complète du module Directeur Général

---

## Table des Matières

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Architecture du Module](#2-architecture-du-module)
3. [Pages et Composants](#3-pages-et-composants)
4. [API et Endpoints](#4-api-et-endpoints)
5. [Statistiques et KPIs](#5-statistiques-et-kpis)
6. [Visualisations Graphiques](#6-visualisations-graphiques)
7. [Fonctionnalités Temps Réel](#7-fonctionnalités-temps-réel)
8. [Permissions et Accès](#8-permissions-et-accès)
9. [Différences avec Autres Modules](#9-différences-avec-autres-modules)
10. [Spécifications Techniques](#10-spécifications-techniques)

---

## 1. Vue d'Ensemble

### 1.1 Définition du Rôle

Le **Directeur Général (DG)** est le rôle exécutif de plus haut niveau dans le système DRHAJS. Ce module fournit une **vue stratégique globale** de l'organisation, permettant au DG de :

- Surveiller la performance globale de toutes les directions
- Comparer les directions entre elles
- Identifier rapidement les anomalies ou sous-performances
- Prendre des décisions stratégiques basées sur des données en temps réel

### 1.2 Portée des Données

**CRITIQUE** : Le DG a accès à **l'intégralité de l'organisation** :

```
Portée DG :
┌────────────────────────────────────────────────────┐
│               TOUTE L'ORGANISATION                  │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │Direction │  │Direction │  │Direction │  ...   │
│  │    A     │  │    B     │  │    C     │        │
│  │          │  │          │  │          │        │
│  │ Services │  │ Services │  │ Services │        │
│  │  Sites   │  │  Sites   │  │  Sites   │        │
│  └──────────┘  └──────────┘  └──────────┘        │
│                                                     │
│  DG voit TOUTES les directions                     │
│  Vue agrégée sans détails individuels agents       │
│  Focus : Statistiques stratégiques globales        │
└────────────────────────────────────────────────────┘
```

**Principe de confidentialité** :
- ❌ **Pas de noms d'agents affichés** (privacy-preserving design)
- ✅ **Statistiques agrégées uniquement**
- ✅ **Métriques de performance par direction/site**
- ✅ **Vue d'ensemble organisationnelle**

### 1.3 Capacités Principales

| Capacité | Statut | Détails |
|----------|--------|---------|
| **Statistiques globales** | ✅ Oui | Toutes directions agrégées |
| **Statistiques par direction** | ✅ Oui | Breakdown détaillé par direction |
| **Statistiques par site** | ✅ Oui | Breakdown géographique |
| **Temps réel** | ✅ Oui | Refresh automatique toutes les 1 seconde |
| **Classement directions** | ✅ Oui | Top 5 directions par taux de présence |
| **Détails agents** | ❌ Non | Pas d'accès aux noms individuels |
| **Gestion justificatifs** | ❌ Non | Réservé RH/Directeur/Secrétaire |
| **Export données** | ❌ Non | Fonctionnalité non implémentée |
| **Rapports** | ❌ Non | Pas de génération de rapports |

### 1.4 Statistiques du Module

- **Nombre de pages** : 2
- **Nombre de méthodes API** : 6 (dgApi)
- **Routes protégées** : 2
- **Items menu** : 2
- **Permissions spécifiques** : VIEW_ALL_DIRECTIONS
- **Fréquence refresh** : 1 seconde (temps réel agressif)

---

## 2. Architecture du Module

### 2.1 Structure des Fichiers

```
src/
├── pages/
│   └── dg/
│       ├── DGDashboard.jsx              # Vue stratégique globale
│       └── DGParDirection.jsx           # Breakdown par direction/site
│
├── services/
│   └── api.js                           # dgApi (lignes 357-387)
│
├── routes/
│   └── index.jsx                        # Routes protégées DG
│
└── utils/
    └── constants.js                     # Menu, routes, permissions
```

### 2.2 Flux de Navigation

```
┌──────────────────────────────────────────────────┐
│          /dg (Statistiques globales)             │
│                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  Total   │  │ Présents │  │ Absents  │      │
│  │  Agents  │  │          │  │          │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│                                                   │
│  ┌─────────────────────────────────────┐        │
│  │   Graphique Présence/Absence        │        │
│  │         (Donut Chart)                │        │
│  └─────────────────────────────────────┘        │
│                                                   │
│  ┌─────────────────────────────────────┐        │
│  │   Top 5 Directions                   │        │
│  │   (Classement par performance)       │        │
│  └─────────────────────────────────────┘        │
│                                                   │
│  Refresh automatique : 1 seconde               │
└──────────────────────────────────────────────────┘
                    │
                    ▼
        ┌────────────────────────┐
        │  /dg/par-direction     │
        │                        │
        │  Toggle: [Direction] [Site] │
        │                        │
        │  Cartes résumé (4)    │
        │  Barres de progression │
        │  Classement détaillé   │
        │                        │
        │  Refresh : 1 seconde   │
        └────────────────────────┘
```

### 2.3 Authentification et Sécurité

**Protection des routes** :
```jsx
<ProtectedRoute allowedRoles={[ROLES.DG, ROLES.ADMIN]}>
  <DGDashboard />
  <DGParDirection />
</ProtectedRoute>
```

**Permissions requises** :
1. `VIEW_ALL_DIRECTIONS` - Voir toutes les directions
2. `VIEW_GLOBAL_STATS` - Voir statistiques globales

**Filtrage backend** :
- Aucun filtrage nécessaire (DG voit tout)
- Backend retourne données agrégées pour toutes directions
- Token JWT vérifie rôle DG ou Admin

---

## 3. Pages et Composants

### 3.1 Page 1 : DGDashboard (Statistiques globales)

**Route** : `/dg`
**Fichier** : `src/pages/dg/DGDashboard.jsx` (11 380 octets)
**Rôle** : Vue stratégique d'ensemble de l'organisation

#### 3.1.1 Sections de la Page

**Section 1 : En-tête avec Sélecteur de Période**

```
┌─────────────────────────────────────────────┐
│  Statistiques globales                       │
│                                               │
│  Période: [Aujourd'hui ▼]  [↻ Actualiser]  │
└─────────────────────────────────────────────┘
```

**Options période** :
- **jour** (Aujourd'hui) - Par défaut
- **semaine** (Cette semaine)
- **mois** (Ce mois)

**Section 2 : Cartes de Statistiques Globales** (Grid 1-2-4 colonnes responsive)

**Carte 1 : Total Agents**
```
┌──────────────────────┐
│  👥 Total Agents     │
│                       │
│       2 847          │
│                       │
│  Tous les effectifs  │
└──────────────────────┘
```

**Carte 2 : Présents**
```
┌──────────────────────┐
│  ✅ Présents         │
│                       │
│       2 654          │
│       93.2%          │
│                       │
│  Agents présents     │
└──────────────────────┘
```
Couleur : Vert `#22c55e`

**Carte 3 : Absents**
```
┌──────────────────────┐
│  ❌ Absents          │
│                       │
│       193            │
│       6.8%           │
│                       │
│  dont 45 justifiés   │
└──────────────────────┘
```
Couleur : Rouge `#ef4444`

**Carte 4 : Retards**
```
┌──────────────────────┐
│  ⏰ Retards          │
│                       │
│       87             │
│       3.1%           │
│                       │
│  Arrivées tardives   │
└──────────────────────┘
```
Couleur : Orange `#f39323`

**Cartes Secondaires** (Grid 3 colonnes)

**Carte 5 : En Mission**
```
┌──────────────────────┐
│  ✈️ En Mission       │
│                       │
│       42             │
│                       │
│  Déplacements        │
└──────────────────────┘
```
Couleur : Bleu `#3b82f6`

**Carte 6 : Taux Présence**
```
┌──────────────────────┐
│  📊 Taux Présence    │
│                       │
│     93.2%            │
│                       │
│  Performance globale │
└──────────────────────┘
```
Couleur : Vert si ≥ 80%, Orange si 60-79%, Rouge si < 60%

**Carte 7 : Moyenne Heures**
```
┌──────────────────────┐
│  ⏱️ Moyenne Heures   │
│                       │
│     7h 45min         │
│                       │
│  Temps de travail    │
└──────────────────────┘
```

**Section 3 : Graphique Présence/Absence (Donut Chart)**

```
┌─────────────────────────────────────┐
│  Répartition Présence/Absence       │
│                                      │
│          ┌─────────┐                │
│       ╱             ╲               │
│     ╱    93.2%       ╲             │
│    │   Présents       │            │
│     ╲                 ╱             │
│       ╲             ╱               │
│          └─────────┘                │
│                                      │
│  Légende:                           │
│  ■ Présents (2654)  □ Absents (193)│
└─────────────────────────────────────┘
```

**Caractéristiques** :
- SVG-based circular chart
- Segment vert pour présents
- Segment gris pour absents
- Pourcentage centré au milieu
- Animation smooth

**Section 4 : Top 5 Directions (Classement Performance)**

```
┌──────────────────────────────────────────────┐
│  Top 5 Directions (Taux de Présence)        │
│                                               │
│  🥇 1. DRH - Direction RH            96.5%  │
│     ████████████████████████░░ 345/358      │
│                                               │
│  🥈 2. DAF - Direction Finances      94.2%  │
│     ███████████████████████░░░ 287/305      │
│                                               │
│  🥉 3. DSI - Direction Informatique  91.8%  │
│     ██████████████████████░░░░ 156/170      │
│                                               │
│  4️⃣  4. DCOM - Direction Comm        89.3%  │
│     █████████████████████░░░░░ 98/110       │
│                                               │
│  5️⃣  5. DG - Direction Générale      87.5%  │
│     ████████████████████░░░░░░ 42/48        │
└──────────────────────────────────────────────┘
```

**Badges de classement** :
- 🥇 Position 1 : Médaille or
- 🥈 Position 2 : Médaille argent
- 🥉 Position 3 : Médaille bronze
- 4️⃣ 5️⃣ Positions 4-5 : Chiffres gris

**Barre de progression** :
- Couleur verte si ≥ 90%
- Couleur orange si 70-89%
- Couleur rouge si < 70%
- Animation progressive (transition 500ms)

#### 3.1.2 API Calls

```javascript
// Chargement initial
const loadStats = async () => {
  setLoading(true);
  try {
    const [globalData, directionsData] = await Promise.all([
      dgApi.getGlobalStats(periode),
      dgApi.getStatsByDirection(periode)
    ]);

    setStats(extractGlobalStats(globalData));
    setDirections(extractDirectionsStats(directionsData));
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

// Refresh silencieux toutes les 1 seconde
const loadStatsSilent = async () => {
  try {
    const [globalData, directionsData] = await Promise.all([
      dgApi.getGlobalStats(periode),
      dgApi.getStatsByDirection(periode)
    ]);

    setStats(extractGlobalStats(globalData));
    setDirections(extractDirectionsStats(directionsData));
  } catch (err) {
    // Silently fail, continue refresh loop
    console.error('Silent refresh failed:', err);
  }
};

// Setup auto-refresh
useEffect(() => {
  loadStats();
  const interval = setInterval(() => {
    loadStatsSilent();
  }, 1000); // Every 1 second

  return () => clearInterval(interval);
}, [periode]);
```

**Utilitaires d'extraction** :
```javascript
const extractGlobalStats = (response) => {
  // Gère plusieurs formats de réponse backend
  if (response?.data?.global) return response.data.global;
  if (response?.global) return response.global;
  if (response?.data) return response.data;
  return response;
};

const extractDirectionsStats = (response) => {
  // Extrait tableau de directions
  if (response?.par_direction) return response.par_direction;
  if (response?.data?.par_direction) return response.data.par_direction;
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};
```

#### 3.1.3 Comportement

**Auto-refresh ultra rapide** :
- ⚡ **1 seconde** entre chaque refresh (très agressif)
- Refresh silencieux (pas de spinner après le premier chargement)
- Continue même en cas d'erreur API
- Nettoyage propre au démontage du composant

**États d'affichage** :
- **Loading** (premier chargement) : Affiche `LoadingScreen`
- **Error** : Affiche `ErrorMessage` avec bouton "Réessayer"
- **Success** : Affiche toutes les sections avec animation

**Calculs dérivés** :
```javascript
// Calcul taux de présence
const tauxPresence = stats.total_agents > 0
  ? ((stats.presents / stats.total_agents) * 100).toFixed(1)
  : 0;

// Tri top 5 directions
const top5 = directions
  .sort((a, b) => b.taux_presence - a.taux_presence)
  .slice(0, 5);
```

---

### 3.2 Page 2 : DGParDirection (Par Direction / Par Site)

**Route** : `/dg/par-direction`
**Fichier** : `src/pages/dg/DGParDirection.jsx` (14 704 octets)
**Rôle** : Breakdown détaillé par direction ou par site

#### 3.2.1 Sections de la Page

**Section 1 : En-tête avec Toggle View**

```
┌─────────────────────────────────────────────────┐
│  Statistiques détaillées                         │
│                                                   │
│  Vue: [Par Direction] [Par Site]                │
│  Période: [Aujourd'hui ▼]  [↻ Actualiser]      │
└─────────────────────────────────────────────────┘
```

**Mode de vue** :
- **Par Direction** : Regroupe par direction (DRH, DAF, DSI, etc.)
- **Par Site** : Regroupe par site géographique (Abidjan, Yamoussoukro, etc.)

**Section 2 : Cartes Résumé** (4 cartes)

```
Grid 2x2 (responsive 1-2-4 colonnes)

┌──────────────┐  ┌──────────────┐
│ 🏢 Directions│  │ 👥 Total     │
│              │  │    Agents    │
│      12      │  │    2 847     │
└──────────────┘  └──────────────┘

┌──────────────┐  ┌──────────────┐
│ ✅ Total     │  │ ❌ Total     │
│    Présents  │  │    Absents   │
│    2 654     │  │     193      │
└──────────────┘  └──────────────┘
```

**Section 3 : Barres de Progression par Direction/Site**

```
┌────────────────────────────────────────────────┐
│  Performance par Direction                      │
│                                                  │
│  DRH - Direction RH                    96.5%   │
│  █████████████████████████████░ 345/358        │
│                                                  │
│  DAF - Direction Finances              94.2%   │
│  ████████████████████████████░░ 287/305        │
│                                                  │
│  DSI - Direction Informatique          91.8%   │
│  ███████████████████████░░░░░░░ 156/170        │
│                                                  │
│  DCOM - Direction Communication        89.3%   │
│  ████████████████████░░░░░░░░░░ 98/110         │
│                                                  │
│  [... autres directions ...]                   │
└────────────────────────────────────────────────┘
```

**Barre empilée (Stacked Bar)** :
- **Rouge** (background) : Total agents
- **Vert** (overlay) : Agents présents
- Largeur proportionnelle au taux de présence
- Animation smooth 700ms ease-out
- Nombres affichés si espace suffisant

**Section 4 : Classement Détaillé**

```
┌────────────────────────────────────────────────┐
│  Classement                                     │
│                                                  │
│  [1] DRH              345 agents      96.5%    │
│      Direction RH                      ████     │
│                                                  │
│  [2] DAF              287 agents      94.2%    │
│      Direction Finances                ████     │
│                                                  │
│  [3] DSI              156 agents      91.8%    │
│      Direction Informatique            ███      │
│                                                  │
│  [... classement complet ...]                  │
└────────────────────────────────────────────────┘
```

**Badge de position** :
- Positions 1-3 : Fond vert
- Positions 4-6 : Fond orange
- Positions 7+ : Fond rouge
- Numéro en blanc

**Code direction** : Affiché en gras (ex: "DRH", "DAF")
**Taux présence** : Background coloré selon performance

#### 3.2.2 API Calls

```javascript
// Chargement basé sur le mode de vue
const loadStats = async () => {
  setLoading(true);
  try {
    let data;
    if (viewMode === 'direction') {
      data = await dgApi.getStatsByDirection(periode);
    } else {
      data = await dgApi.getStatsBySite();
    }

    const extracted = extractDirectionsStats(data);
    setStats(extracted);

    // Calcul totaux
    const totals = extracted.reduce((acc, item) => ({
      total_agents: acc.total_agents + item.total_agents,
      presents: acc.presents + item.presents,
      absents: acc.absents + item.absents
    }), { total_agents: 0, presents: 0, absents: 0 });

    setTotals(totals);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

// Refresh silencieux toutes les 1 seconde
const loadStatsSilent = async () => {
  try {
    let data;
    if (viewMode === 'direction') {
      data = await dgApi.getStatsByDirection(periode);
    } else {
      data = await dgApi.getStatsBySite();
    }

    const extracted = extractDirectionsStats(data);
    setStats(extracted);

    const totals = extracted.reduce((acc, item) => ({
      total_agents: acc.total_agents + item.total_agents,
      presents: acc.presents + item.presents,
      absents: acc.absents + item.absents
    }), { total_agents: 0, presents: 0, absents: 0 });

    setTotals(totals);
  } catch (err) {
    console.error('Silent refresh failed:', err);
  }
};

// Auto-refresh setup
useEffect(() => {
  loadStats();
  const interval = setInterval(() => {
    loadStatsSilent();
  }, 1000); // Every 1 second

  return () => clearInterval(interval);
}, [periode, viewMode]);
```

#### 3.2.3 Fonctionnalités

**Toggle entre vues** :
```javascript
const [viewMode, setViewMode] = useState('direction'); // ou 'site'

const handleToggle = (mode) => {
  setViewMode(mode);
  // Déclenche rechargement via useEffect
};
```

**Tri automatique** :
- Par défaut : Tri par taux de présence décroissant
- Les meilleures directions en haut
- Badge de position coloré selon performance

**Calcul des totaux** :
```javascript
const totals = stats.reduce((acc, item) => ({
  total_agents: acc.total_agents + item.total_agents,
  presents: acc.presents + item.presents,
  absents: acc.absents + item.absents
}), { total_agents: 0, presents: 0, absents: 0 });
```

**Couleur dynamique** :
```javascript
const getColorClass = (taux) => {
  if (taux >= 90) return 'bg-green-500 text-white';
  if (taux >= 80) return 'bg-green-400 text-white';
  if (taux >= 70) return 'bg-orange-500 text-white';
  if (taux >= 60) return 'bg-orange-400 text-gray-900';
  return 'bg-red-500 text-white';
};
```

---

## 4. API et Endpoints

### 4.1 dgApi - Vue d'Ensemble

**Localisation** : `src/services/api.js` (lignes 357-387)

**6 méthodes disponibles** :

| # | Méthode | Endpoint | HTTP | Rôle |
|---|---------|----------|------|------|
| 1 | `getGlobalStats` | `/api/dg/stats/globales` | GET | Statistiques globales agrégées |
| 2 | `getStatsByDirection` | `/api/dg/stats/par-direction` | GET | Stats par direction |
| 3 | `getStatsBySite` | `/api/dg/stats/par-site` | GET | Stats par site géographique |
| 4 | `getPresents` | `/api/dg/presents/:date` | GET | Liste présents (sans noms) |
| 5 | `getAbsents` | `/api/dg/absents/:date` | GET | Liste absents (sans noms) |
| 6 | `getMissions` | `/api/dg/missions/:date` | GET | Liste missions (sans noms) |

### 4.2 Détail des Endpoints

#### 4.2.1 GET /api/dg/stats/globales

**Description** : Récupère les statistiques globales de toute l'organisation

**Paramètres Query** :
```
?periode=jour       (aujourd'hui)
?periode=semaine    (cette semaine)
?periode=mois       (ce mois)
```

**Réponse 200 OK** :
```json
{
  "total_agents": 2847,
  "presents": 2654,
  "absents": 193,
  "retards": 87,
  "en_mission": 42,
  "absents_justifies": 45,
  "taux_presence": 93.2,
  "moyenne_heures": "07:45:00"
}
```

**Calculs backend** :
```sql
SELECT
  COUNT(DISTINCT a.id) as total_agents,
  SUM(CASE WHEN p.heure_arrivee IS NOT NULL THEN 1 ELSE 0 END) as presents,
  SUM(CASE WHEN p.heure_arrivee IS NULL AND m.id IS NULL THEN 1 ELSE 0 END) as absents,
  SUM(CASE WHEN p.est_retard = true THEN 1 ELSE 0 END) as retards,
  SUM(CASE WHEN m.id IS NOT NULL THEN 1 ELSE 0 END) as en_mission,
  SUM(CASE WHEN j.statut = 'valide' THEN 1 ELSE 0 END) as absents_justifies,
  (SUM(CASE WHEN p.heure_arrivee IS NOT NULL THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT a.id)) as taux_presence,
  AVG(EXTRACT(EPOCH FROM (p.heure_depart - p.heure_arrivee)) / 3600) as moyenne_heures
FROM agents a
LEFT JOIN pointages p ON p.agent_id = a.id AND p.date = CURRENT_DATE
LEFT JOIN missions m ON m.agent_id = a.id AND CURRENT_DATE BETWEEN m.date_debut AND m.date_fin
LEFT JOIN justificatifs j ON j.agent_id = a.id AND CURRENT_DATE BETWEEN j.date_debut AND j.date_fin
```

---

#### 4.2.2 GET /api/dg/stats/par-direction

**Description** : Récupère les statistiques détaillées par direction

**Paramètres Query** :
```
?periode=jour       (défaut)
?periode=semaine
?periode=mois
```

**Réponse 200 OK** :
```json
{
  "par_direction": [
    {
      "direction_id": "uuid",
      "direction_code": "DRH",
      "direction_nom": "Direction des Ressources Humaines",
      "total_agents": 358,
      "presents": 345,
      "absents": 13,
      "retards": 8,
      "taux_presence": 96.5
    },
    {
      "direction_id": "uuid",
      "direction_code": "DAF",
      "direction_nom": "Direction Administrative et Financière",
      "total_agents": 305,
      "presents": 287,
      "absents": 18,
      "retards": 12,
      "taux_presence": 94.2
    },
    // ... autres directions
  ]
}
```

**Tri backend** : Par `taux_presence DESC` (meilleure direction en premier)

---

#### 4.2.3 GET /api/dg/stats/par-site

**Description** : Récupère les statistiques détaillées par site géographique

**Réponse 200 OK** :
```json
{
  "par_site": [
    {
      "site_id": "uuid",
      "site_code": "ABJ",
      "site_nom": "Abidjan - Plateau",
      "total_agents": 1523,
      "presents": 1432,
      "absents": 91,
      "retards": 45,
      "taux_presence": 94.0
    },
    {
      "site_id": "uuid",
      "site_code": "YAM",
      "site_nom": "Yamoussoukro - Centre",
      "total_agents": 487,
      "presents": 451,
      "absents": 36,
      "retards": 18,
      "taux_presence": 92.6
    },
    // ... autres sites
  ]
}
```

**Tri backend** : Par `taux_presence DESC`

---

#### 4.2.4 GET /api/dg/presents/:date

**Description** : Récupère le nombre d'agents présents (sans détails nominatifs)

**Paramètres** :
- **Path** : `:date` - Date au format YYYY-MM-DD

**Endpoint complet** : `/api/dg/presents/2026-01-30`

**Réponse 200 OK** :
```json
{
  "date": "2026-01-30",
  "total_presents": 2654,
  "par_direction": [
    {
      "direction_code": "DRH",
      "direction_nom": "Direction RH",
      "nombre_presents": 345
    },
    // ... autres directions
  ]
}
```

**Note** : ❌ **Pas de noms d'agents** (privacy-preserving)

---

#### 4.2.5 GET /api/dg/absents/:date

**Description** : Récupère le nombre d'agents absents (sans détails nominatifs)

**Paramètres** :
- **Path** : `:date` - Date au format YYYY-MM-DD

**Endpoint complet** : `/api/dg/absents/2026-01-30`

**Réponse 200 OK** :
```json
{
  "date": "2026-01-30",
  "total_absents": 193,
  "absents_justifies": 45,
  "absents_non_justifies": 148,
  "par_direction": [
    {
      "direction_code": "DRH",
      "direction_nom": "Direction RH",
      "nombre_absents": 13,
      "justifies": 3
    },
    // ... autres directions
  ]
}
```

---

#### 4.2.6 GET /api/dg/missions/:date

**Description** : Récupère le nombre d'agents en mission (sans détails nominatifs)

**Paramètres** :
- **Path** : `:date` - Date au format YYYY-MM-DD

**Endpoint complet** : `/api/dg/missions/2026-01-30`

**Réponse 200 OK** :
```json
{
  "date": "2026-01-30",
  "total_missions": 42,
  "par_direction": [
    {
      "direction_code": "DRH",
      "direction_nom": "Direction RH",
      "nombre_missions": 5
    },
    // ... autres directions
  ]
}
```

---

### 4.3 Headers HTTP Standard

Toutes les requêtes incluent :
```
Authorization: Bearer <access_token>
Content-Type: application/json
Accept: application/json
```

Toutes les réponses incluent :
```
Content-Type: application/json
X-Request-ID: uuid
Cache-Control: no-cache, no-store, must-revalidate
```

**Note cache** : ❌ **Pas de cache** car données temps réel

### 4.4 Gestion des Erreurs

**Codes d'erreur standard** :

| Code | Signification | Action |
|------|---------------|--------|
| 200 | Success | Afficher données |
| 401 | Unauthorized | Rediriger vers /login |
| 403 | Forbidden | Afficher "Accès refusé" (non DG) |
| 500 | Server Error | Afficher "Erreur serveur" + retry |
| 503 | Service Unavailable | "Service temporairement indisponible" |

**Format erreur** :
```json
{
  "error": "UNAUTHORIZED",
  "message": "Accès réservé au Directeur Général",
  "status": 403
}
```

---

## 5. Statistiques et KPIs

### 5.1 KPIs Principaux

**1. Total Agents**
- **Définition** : Nombre total d'agents actifs dans l'organisation
- **Calcul** : `COUNT(agents WHERE statut = 'actif')`
- **Affichage** : Nombre entier (ex: 2 847)

**2. Présents**
- **Définition** : Agents ayant pointé leur arrivée aujourd'hui
- **Calcul** : `COUNT(pointages WHERE date = TODAY AND heure_arrivee IS NOT NULL)`
- **Affichage** : Nombre + pourcentage (ex: 2 654 / 93.2%)

**3. Absents**
- **Définition** : Agents n'ayant pas pointé et non en mission
- **Calcul** : `total_agents - presents - en_mission`
- **Affichage** : Nombre + pourcentage + justifiés (ex: 193 / 6.8% dont 45 justifiés)

**4. Retards**
- **Définition** : Agents arrivés après l'heure normale de travail
- **Calcul** : `COUNT(pointages WHERE heure_arrivee > heure_normale + tolerance)`
- **Affichage** : Nombre + pourcentage (ex: 87 / 3.1%)

**5. En Mission**
- **Définition** : Agents en déplacement officiel
- **Calcul** : `COUNT(missions WHERE date BETWEEN date_debut AND date_fin)`
- **Affichage** : Nombre (ex: 42)

**6. Taux Présence**
- **Définition** : Ratio présents / total agents
- **Formule** : `(presents / total_agents) * 100`
- **Affichage** : Pourcentage (ex: 93.2%)
- **Code couleur** :
  - ✅ Vert si ≥ 80%
  - 🟠 Orange si 60-79%
  - 🔴 Rouge si < 60%

**7. Moyenne Heures Travaillées**
- **Définition** : Moyenne des heures travaillées par jour
- **Calcul** : `AVG(heure_depart - heure_arrivee - pause_duree)`
- **Affichage** : Format HH:MM (ex: 7h 45min)

### 5.2 KPIs par Direction

**Pour chaque direction** :

| Métrique | Calcul | Utilisation |
|----------|--------|-------------|
| Total agents | Count agents in direction | Taille de la direction |
| Présents | Count present in direction | Performance |
| Absents | Count absent in direction | Problèmes éventuels |
| Retards | Count late in direction | Discipline |
| Taux présence | (presents / total) * 100 | Classement |

**Classement** :
- Tri par `taux_presence DESC`
- Top 5 affiché avec médailles
- Reste affiché en liste

### 5.3 KPIs par Site

**Pour chaque site géographique** :

| Métrique | Calcul | Utilisation |
|----------|--------|-------------|
| Total agents | Count agents at site | Taille du site |
| Présents | Count present at site | Performance site |
| Absents | Count absent at site | Problèmes logistiques |
| Taux présence | (presents / total) * 100 | Comparaison sites |

**Analyse géographique** :
- Identifier sites sous-performants
- Détecter problèmes locaux (transport, infrastructure)
- Optimiser ressources par zone

---

## 6. Visualisations Graphiques

### 6.1 Donut Chart (Présence/Absence)

**Type** : Graphique circulaire avec trou central (donut)

**Données affichées** :
- Segment vert : Pourcentage présents
- Segment gris : Pourcentage absents
- Centre : Taux présence (grand chiffre)

**Implémentation SVG** :
```jsx
const DonutChart = ({ presents, absents }) => {
  const total = presents + absents;
  const presentPercent = (presents / total) * 100;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (presentPercent / 100) * circumference;

  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {/* Background circle (gris - absents) */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="30"
      />

      {/* Foreground circle (vert - présents) */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="#22c55e"
        strokeWidth="30"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 100 100)"
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />

      {/* Texte central */}
      <text x="100" y="100" textAnchor="middle" dominantBaseline="middle"
            className="text-2xl font-bold">
        {presentPercent.toFixed(1)}%
      </text>
    </svg>
  );
};
```

**Légende** :
```
■ Présents (2654)   □ Absents (193)
```

### 6.2 Top 5 Directions (Barres Horizontales)

**Type** : Barres de progression horizontales avec badges

**Éléments** :
1. **Badge de position** : 🥇🥈🥉4️⃣5️⃣
2. **Nom direction** : "DRH - Direction Ressources Humaines"
3. **Pourcentage** : "96.5%"
4. **Barre de progression** : Longueur proportionnelle au taux
5. **Effectifs** : "345/358"

**Code exemple** :
```jsx
const Top5Directions = ({ directions }) => {
  const top5 = directions
    .sort((a, b) => b.taux_presence - a.taux_presence)
    .slice(0, 5);

  const getBadge = (index) => {
    const badges = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
    return badges[index];
  };

  const getColorClass = (taux) => {
    if (taux >= 90) return 'bg-green-500';
    if (taux >= 70) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-4">
      {top5.map((dir, index) => (
        <div key={dir.direction_id} className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getBadge(index)}</span>
              <span className="font-semibold">
                {dir.direction_code} - {dir.direction_nom}
              </span>
            </div>
            <span className="font-bold">{dir.taux_presence}%</span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-6 relative overflow-hidden">
            <div
              className={`h-full ${getColorClass(dir.taux_presence)}
                         transition-all duration-500 ease-out`}
              style={{ width: `${dir.taux_presence}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center
                           text-sm font-medium text-gray-700">
              {dir.presents}/{dir.total_agents}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
```

### 6.3 Barres Empilées (Par Direction/Site)

**Type** : Barres horizontales avec fond rouge (total) et overlay vert (présents)

**Structure** :
```
Direction RH                96.5%
█████████████████████████████░  345/358
```

**Implémentation** :
```jsx
const StackedBar = ({ item }) => {
  const presentWidth = (item.presents / item.total_agents) * 100;

  return (
    <div className="space-y-1">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <span className="font-semibold">{item.direction_nom}</span>
        <span className="font-bold text-green-600">{item.taux_presence}%</span>
      </div>

      {/* Barre empilée */}
      <div className="relative w-full h-8 bg-red-200 rounded-lg overflow-hidden">
        {/* Overlay vert pour présents */}
        <div
          className="absolute inset-y-0 left-0 bg-green-500
                     transition-all duration-700 ease-out"
          style={{ width: `${presentWidth}%` }}
        />

        {/* Texte overlay */}
        <div className="absolute inset-0 flex items-center justify-between px-3">
          <span className="text-sm font-medium text-white drop-shadow">
            {item.presents} présents
          </span>
          {item.total_agents - item.presents > 0 && (
            <span className="text-sm font-medium text-gray-700">
              {item.total_agents - item.presents} absents
            </span>
          )}
        </div>
      </div>

      {/* Total */}
      <div className="text-xs text-gray-500">
        Total: {item.total_agents} agents
      </div>
    </div>
  );
};
```

**Animation** :
- Transition smooth 700ms ease-out
- Width progresse de 0% à valeur réelle au montage
- Mise à jour fluide lors du refresh

---

## 7. Fonctionnalités Temps Réel

### 7.1 Auto-Refresh Ultra Rapide

**Configuration** : ⚡ **1 seconde** entre chaque refresh

```javascript
useEffect(() => {
  // Chargement initial
  loadStats();

  // Setup interval
  const interval = setInterval(() => {
    loadStatsSilent(); // Sans spinner
  }, 1000); // 1000ms = 1 seconde

  // Cleanup
  return () => clearInterval(interval);
}, [periode, viewMode]); // Redémarre si période ou vue change
```

**Stratégie** :
1. **Premier chargement** : Avec loading spinner
2. **Refreshs suivants** : Silencieux (pas de spinner)
3. **Erreurs** : Logguées mais n'arrêtent pas le refresh
4. **Cleanup** : Interval clearé au démontage

### 7.2 Chargement Silencieux

**Fonction `loadStatsSilent`** :
```javascript
const loadStatsSilent = async () => {
  try {
    const [globalData, directionsData] = await Promise.all([
      dgApi.getGlobalStats(periode),
      dgApi.getStatsByDirection(periode)
    ]);

    // Mise à jour état sans loader
    setStats(extractGlobalStats(globalData));
    setDirections(extractDirectionsStats(directionsData));
  } catch (err) {
    // Échec silencieux
    console.error('Silent refresh failed:', err);
    // N'affiche pas d'erreur à l'utilisateur
    // Continue le refresh loop
  }
};
```

**Avantages** :
- Pas de flash de loading
- UX fluide
- Continue même en cas d'erreur ponctuelle

**Inconvénients** :
- Charge élevée sur l'API (60 requêtes/minute)
- Consommation réseau importante
- Peut masquer problèmes backend

### 7.3 Requêtes Parallèles

**Utilisation de `Promise.all()`** :
```javascript
const [globalData, directionsData] = await Promise.all([
  dgApi.getGlobalStats(periode),
  dgApi.getStatsByDirection(periode)
]);
```

**Avantage** :
- Réduit le temps de chargement total
- 2 requêtes en parallèle au lieu de séquentiel
- Si une échoue, l'autre peut réussir

### 7.4 Gestion Multi-Format Réponse

**Utilitaires robustes** :
```javascript
const extractGlobalStats = (response) => {
  // Essaie plusieurs chemins d'accès
  if (response?.data?.global) return response.data.global;
  if (response?.global) return response.global;
  if (response?.data) return response.data;
  return response || {};
};

const extractDirectionsStats = (response) => {
  // Gère différents formats array
  if (response?.par_direction) return response.par_direction;
  if (response?.data?.par_direction) return response.data.par_direction;
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};
```

**Raison** :
- Backend peut retourner différents formats
- Évite erreurs si structure change
- Graceful degradation

### 7.5 Performance et Optimisation

**Métriques actuelles** :
- **Fréquence** : 1 requête/seconde
- **Nombre endpoints** : 2 par refresh (globales + directions)
- **Charge API** : 120 requêtes/minute (2 endpoints × 60 secondes)
- **Taille réponse** : ~5-10 KB par requête
- **Bande passante** : ~600-1200 KB/minute

**Recommandations optimisation** :

1. **Réduire fréquence** :
   ```javascript
   // Au lieu de 1 seconde
   setInterval(loadStatsSilent, 5000); // 5 secondes
   // Réduit charge de 83%
   ```

2. **Implémenter WebSocket** :
   ```javascript
   const ws = new WebSocket('wss://api-pointage.stats.ci/dg/realtime');
   ws.onmessage = (event) => {
     const data = JSON.parse(event.data);
     setStats(data);
   };
   ```

3. **Server-Sent Events (SSE)** :
   ```javascript
   const eventSource = new EventSource('/api/dg/stats/stream');
   eventSource.onmessage = (event) => {
     setStats(JSON.parse(event.data));
   };
   ```

4. **Caching côté client** :
   ```javascript
   // Cache 30 secondes
   const cache = new Map();
   const cacheKey = `${periode}-${Date.now() / 30000}`;
   if (cache.has(cacheKey)) {
     return cache.get(cacheKey);
   }
   ```

---

## 8. Permissions et Accès

### 8.1 Permissions DG

**Définies dans** : `src/utils/constants.js`

```javascript
const PERMISSIONS = {
  // Permissions DG
  VIEW_ALL_DIRECTIONS: [ROLES.DG, ROLES.RH, ROLES.ADMIN],
  VIEW_GLOBAL_STATS: [ROLES.DG, ROLES.ADMIN],
  VIEW_COMPARATIVE_STATS: [ROLES.DG, ROLES.ADMIN],

  // Permissions NON accordées au DG
  MANAGE_USERS: [ROLES.ADMIN],
  VALIDATE_JUSTIFICATIFS: [ROLES.RH],
  SUBMIT_JUSTIFICATIFS: [ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.RH],
  MANAGE_AGENTS: [ROLES.RH, ROLES.ADMIN],
  EXPORT_DATA: [ROLES.RH, ROLES.ADMIN],
};
```

### 8.2 Restrictions d'Accès

**Pages accessibles** :

| Page | Accessible DG ? | Accessible Admin ? |
|------|-----------------|-------------------|
| `/dg/*` | ✅ Oui (2 pages) | ✅ Oui |
| `/admin/*` | ❌ Non | ✅ Oui |
| `/rh/*` | ❌ Non | ✅ Oui |
| `/directeur/*` | ❌ Non | ✅ Oui |
| `/secretaire/*` | ❌ Non | ❌ Non |
| `/vigile/*` | ❌ Non | ❌ Non |

**Données visibles** :
- ✅ Statistiques globales (toutes directions)
- ✅ Statistiques par direction
- ✅ Statistiques par site
- ✅ Taux de présence, absences, retards
- ❌ Noms d'agents individuels
- ❌ Détails personnels agents
- ❌ Historique pointages individuel
- ❌ Justificatifs détaillés

**Actions autorisées** :
- ✅ Consulter stats globales
- ✅ Comparer directions
- ✅ Voir classements
- ✅ Changer période d'analyse
- ✅ Toggle entre vues (direction/site)
- ❌ Gérer agents
- ❌ Valider justificatifs
- ❌ Modifier données
- ❌ Exporter rapports
- ❌ Configurer système

### 8.3 Protection des Routes

**ProtectedRoute Component** :
```jsx
<ProtectedRoute allowedRoles={[ROLES.DG, ROLES.ADMIN]}>
  <DGDashboard />
</ProtectedRoute>

<ProtectedRoute allowedRoles={[ROLES.DG, ROLES.ADMIN]}>
  <DGParDirection />
</ProtectedRoute>
```

**Comportement** :
- Si utilisateur DG ou Admin → Accès autorisé
- Si autre rôle → Redirection vers route par défaut du rôle
- Si non authentifié → Redirection vers `/login`

### 8.4 Filtrage Backend

**Pas de filtrage nécessaire** :
- DG a accès à toutes les directions
- Backend retourne toutes les données agrégées
- Pas de `direction_id` dans le WHERE clause

**Vérification JWT** :
```javascript
// Middleware backend
const requireDG = (req, res, next) => {
  const { role } = req.user; // Extrait du JWT

  if (role !== 'dg' && role !== 'admin') {
    return res.status(403).json({
      error: 'FORBIDDEN',
      message: 'Accès réservé au Directeur Général'
    });
  }

  next();
};

// Application route
router.get('/api/dg/stats/globales', requireDG, getGlobalStats);
```

---

## 9. Différences avec Autres Modules

### 9.1 Tableau Comparatif

| Aspect | DG | RH | Directeur | Secrétaire | Vigile |
|--------|----|----|-----------|------------|--------|
| **Nombre pages** | 2 | 11+ | 7 | 7 | 1 |
| **Portée données** | Toutes directions | Toutes directions | Sa direction | Sa direction | Son site |
| **Noms agents** | ❌ Non | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| **Vue stratégique** | ✅ Oui | ❌ Non | ❌ Non | ❌ Non | ❌ Non |
| **Classement directions** | ✅ Oui | ❌ Non | ❌ Non | ❌ Non | N/A |
| **Auto-refresh** | 1 sec | 30 sec | Manuel | Manuel | 5 sec |
| **Graphiques** | 3 types | 5+ types | 2 types | 0 | 0 |
| **Export** | ❌ Non | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| **Justificatifs** | ❌ Non | ✅ Valider | ✅ Soumettre | ✅ Soumettre | ❌ Non |
| **Gestion agents** | ❌ Non | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |

### 9.2 Positionnement Hiérarchique

```
┌────────────────────────────────────────────┐
│              NIVEAU EXÉCUTIF               │
│                                             │
│  ┌─────────────────────────────────────┐  │
│  │            DG                        │  │
│  │  Vue stratégique globale             │  │
│  │  Toutes directions agrégées          │  │
│  │  Pas de détails individuels          │  │
│  └─────────────────────────────────────┘  │
└────────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐    ┌────────▼────────┐
│  NIVEAU ADMIN  │    │ NIVEAU DIRECTION│
│                │    │                  │
│  ┌──────────┐ │    │  ┌────────────┐ │
│  │   RH     │ │    │  │ Directeur  │ │
│  │  Gestion │ │    │  │   Chef     │ │
│  │ complète │ │    │  │ direction  │ │
│  └──────────┘ │    │  └────────────┘ │
│                │    │                  │
│  ┌──────────┐ │    │  ┌────────────┐ │
│  │  Admin   │ │    │  │Secrétaire  │ │
│  │ Système  │ │    │  │   Admin    │ │
│  └──────────┘ │    │  │ direction  │ │
└────────────────┘    │  └────────────┘ │
                      └──────────────────┘
                              │
                      ┌───────▼────────┐
                      │  NIVEAU SITE   │
                      │                 │
                      │  ┌──────────┐  │
                      │  │  Vigile  │  │
                      │  │   Site   │  │
                      │  └──────────┘  │
                      └─────────────────┘
```

### 9.3 Cas d'Usage Typiques

**DG utilise le module pour** :
1. ✅ Surveiller performance globale organisation
2. ✅ Identifier directions sous-performantes
3. ✅ Comparer taux de présence entre entités
4. ✅ Détecter anomalies en temps réel
5. ✅ Prendre décisions stratégiques basées sur données

**DG NE peut PAS** :
1. ❌ Voir noms d'agents spécifiques
2. ❌ Gérer justificatifs
3. ❌ Modifier données
4. ❌ Exporter rapports détaillés
5. ❌ Accéder aux fonctions opérationnelles RH

**Workflow typique DG** :
```
1. Connexion → Redirection /dg
2. Vue dashboard global
3. Identification direction problématique (ex: 65% présence)
4. Navigation /dg/par-direction
5. Consultation détails direction concernée
6. Décision : Contacter directeur de la direction
7. (Le DG ne corrige pas lui-même, il délègue)
```

---

## 10. Spécifications Techniques

### 10.1 Technologies Utilisées

**Frontend** :
- React 19.2.0
- React Router 7.12.0
- Tailwind CSS 4.1.18
- Custom emoji icon system (pas Lucide React)
- date-fns (manipulation dates)

**Build** :
- Vite 7.2.4
- ESLint
- PostCSS

**Backend API** :
- Base URL : `https://api-pointage.stats.ci`
- Format : REST JSON
- Authentification : JWT Bearer Token
- Pas de cache (données temps réel)

### 10.2 Structure de Fichiers

```
src/pages/dg/
├── DGDashboard.jsx (11,380 bytes)
│   ├── Import React, hooks
│   ├── Import dgApi
│   ├── État local (stats, directions, loading, error)
│   ├── loadStats() - Chargement initial
│   ├── loadStatsSilent() - Refresh silencieux
│   ├── useEffect() - Setup auto-refresh 1sec
│   ├── Render: Header, Stats cards, Donut chart, Top 5
│   └── Export default DGDashboard
│
└── DGParDirection.jsx (14,704 bytes)
    ├── Import React, hooks
    ├── Import dgApi
    ├── État local (stats, totals, viewMode, periode, loading, error)
    ├── loadStats() - Chargement basé sur viewMode
    ├── loadStatsSilent() - Refresh silencieux
    ├── useEffect() - Setup auto-refresh 1sec
    ├── Render: Header, Toggle, Summary cards, Progress bars, Ranking
    └── Export default DGParDirection

src/services/api.js
└── dgApi (lines 357-387)
    ├── getGlobalStats(periode)
    ├── getStatsByDirection(periode)
    ├── getStatsBySite()
    ├── getPresents(date)
    ├── getAbsents(date)
    └── getMissions(date)

src/routes/index.jsx
└── DG Routes (lines 184-200)
    ├── /dg → <ProtectedRoute><DGDashboard /></ProtectedRoute>
    └── /dg/par-direction → <ProtectedRoute><DGParDirection /></ProtectedRoute>

src/utils/constants.js
├── ROLES.DG = 'dg'
├── ROUTES.DG_DASHBOARD = '/dg'
├── ROUTES.DG_STATS_DIRECTION = '/dg/par-direction'
├── DEFAULT_ROUTE_BY_ROLE[ROLES.DG] = ROUTES.DG_DASHBOARD
└── MENU_CONFIG[ROLES.DG] = [...]
```

### 10.3 Performance

**Métriques** :
- **Chargement initial** : ~500-800ms (2 requêtes API parallèles)
- **Refresh** : ~200-400ms (données déjà affichées)
- **Taille bundle** : ~45 KB (DGDashboard) + ~52 KB (DGParDirection)
- **Mémoire** : ~15-20 MB (avec refresh actif)

**Optimisations** :
1. ✅ `Promise.all()` pour requêtes parallèles
2. ✅ Refresh silencieux (pas de re-render complet)
3. ✅ Extraction robuste (gère erreurs format)
4. ❌ Pas de memoization (useMemo/useCallback)
5. ❌ Pas de virtualization (listes courtes)
6. ❌ Pas de lazy loading (2 pages seulement)

**Recommandations** :
```javascript
// 1. Memoiser calculs coûteux
const top5 = useMemo(() => {
  return directions
    .sort((a, b) => b.taux_presence - a.taux_presence)
    .slice(0, 5);
}, [directions]);

// 2. Éviter re-render inutiles
const loadStatsSilent = useCallback(async () => {
  // ...
}, [periode]);

// 3. Debounce changement période
const debouncedPeriode = useDebounce(periode, 500);
useEffect(() => {
  loadStats();
}, [debouncedPeriode]);
```

### 10.4 Sécurité

**Mesures implémentées** :

1. **JWT avec expiration courte** : 15 minutes
2. **Refresh token rotation** : 7 jours
3. **HTTPS uniquement** : Force TLS 1.2+
4. **Protection CSRF** : Token dans header
5. **Validation rôle backend** : requireDG middleware
6. **Audit trail** : Logs de toutes consultations
7. **Rate limiting** : API throttling
8. **Pas de cache données sensibles** : no-cache headers

**Vulnérabilités potentielles** :
- ⚠️ Requêtes API trop fréquentes (1/sec) = risque DDoS involontaire
- ⚠️ Pas de timeout sur requêtes API
- ⚠️ Pas de retry logic en cas d'échec
- ⚠️ Console.error expose détails erreurs (dev mode)

**Recommandations** :
```javascript
// 1. Ajouter timeout
const fetchWithTimeout = (url, timeout = 5000) => {
  return Promise.race([
    fetch(url),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), timeout)
    )
  ]);
};

// 2. Implémenter retry avec backoff exponentiel
const fetchWithRetry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (err) {
    if (retries === 0) throw err;
    await new Promise(resolve => setTimeout(resolve, delay));
    return fetchWithRetry(fn, retries - 1, delay * 2);
  }
};

// 3. Rate limiting côté client
const rateLimiter = new RateLimiter({ maxRequests: 10, perSeconds: 60 });
await rateLimiter.wait();
await dgApi.getGlobalStats();
```

### 10.5 Accessibilité (A11y)

**État actuel** :
- ✅ Structure sémantique HTML5
- ✅ Contraste couleurs suffisant (≥ 4.5:1)
- ✅ Tailles texte lisibles (≥ 14px)
- ❌ Pas d'ARIA labels
- ❌ Pas de navigation clavier
- ❌ Pas de screen reader announcements
- ❌ Graphiques SVG sans alternatives textuelles

**Améliorations recommandées** :
```jsx
// 1. ARIA labels
<div role="region" aria-label="Statistiques globales">
  <div role="status" aria-live="polite">
    {stats.presents} agents présents sur {stats.total_agents}
  </div>
</div>

// 2. Boutons accessibles
<button
  aria-label="Actualiser les données"
  onClick={loadStats}
>
  <span aria-hidden="true">↻</span>
  Actualiser
</button>

// 3. Alternative textuelle pour graphiques
<svg aria-labelledby="chart-title chart-desc">
  <title id="chart-title">Graphique de présence</title>
  <desc id="chart-desc">
    {stats.presents} agents présents ({tauxPresence}%)
    sur {stats.total_agents} au total
  </desc>
  {/* ... */}
</svg>
```

### 10.6 Responsive Design

**Breakpoints** :

| Largeur | Adaptation |
|---------|------------|
| < 640px (sm) | 1 colonne, sidebar collapse, cartes stacked |
| 640-768px (md) | 2 colonnes, sidebar drawer |
| 768-1024px (lg) | 3 colonnes, sidebar visible |
| ≥ 1024px (xl) | 4 colonnes, layout optimal |

**Grid responsive** :
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Stats cards */}
</div>
```

**Mobile UX** :
- Sidebar → Hamburger menu
- Tableaux → Scroll horizontal
- Graphiques → Taille réduite
- Touch targets ≥ 44x44px

---

## Annexe A : Formats de Réponse API

### Format Global Stats

```json
{
  "total_agents": 2847,
  "presents": 2654,
  "absents": 193,
  "retards": 87,
  "en_mission": 42,
  "absents_justifies": 45,
  "taux_presence": 93.2,
  "moyenne_heures": "07:45:00",
  "periode": "jour",
  "date": "2026-01-30"
}
```

### Format Stats par Direction

```json
{
  "par_direction": [
    {
      "direction_id": "uuid-1",
      "direction_code": "DRH",
      "direction_nom": "Direction des Ressources Humaines",
      "total_agents": 358,
      "presents": 345,
      "absents": 13,
      "retards": 8,
      "en_mission": 5,
      "taux_presence": 96.5
    },
    // ... autres directions
  ],
  "periode": "jour",
  "date": "2026-01-30"
}
```

### Format Stats par Site

```json
{
  "par_site": [
    {
      "site_id": "uuid-1",
      "site_code": "ABJ",
      "site_nom": "Abidjan - Plateau",
      "total_agents": 1523,
      "presents": 1432,
      "absents": 91,
      "retards": 45,
      "en_mission": 23,
      "taux_presence": 94.0
    },
    // ... autres sites
  ]
}
```

---

## Annexe B : Checklist de Test

### Tests Fonctionnels DG

**DGDashboard** :
- [ ] Affichage 7 cartes stats correctes
- [ ] Donut chart affiche bon pourcentage
- [ ] Top 5 directions trié par taux présence
- [ ] Médailles positions 1-3 affichées
- [ ] Sélecteur période change données (jour/semaine/mois)
- [ ] Bouton actualiser recharge données
- [ ] Auto-refresh toutes les 1 seconde fonctionne
- [ ] Aucun flash de loading après premier chargement

**DGParDirection** :
- [ ] Toggle Direction/Site change vue
- [ ] 4 cartes résumé correctes
- [ ] Barres empilées affichent proportions correctes
- [ ] Animation bars smooth (700ms)
- [ ] Classement trié par taux présence DESC
- [ ] Badges position colorés selon performance
- [ ] Auto-refresh 1 seconde fonctionne
- [ ] Changement période recharge données

### Tests de Sécurité

**Authentification** :
- [ ] Accès pages requiert connexion
- [ ] Redirection /login si non authentifié
- [ ] Seul DG ou Admin peut accéder
- [ ] Autres rôles redirigés

**Autorisation** :
- [ ] RH ne peut pas accéder /dg
- [ ] Directeur ne peut pas accéder /dg
- [ ] Vigile ne peut pas accéder /dg
- [ ] Admin PEUT accéder /dg

**Données** :
- [ ] Aucun nom d'agent affiché
- [ ] Stats agrégées uniquement
- [ ] Pas d'info personnelle exposée

### Tests de Performance

- [ ] Chargement initial < 1 seconde
- [ ] Refresh silencieux < 500ms
- [ ] Pas de memory leak après 100 refresh
- [ ] Pas de lag sur animation charts
- [ ] Scroll fluide sur liste directions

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
- ✅ 2 pages documentées en détail
- ✅ 6 méthodes API spécifiées
- ✅ Graphiques et visualisations décrites
- ✅ Fonctionnalités temps réel documentées
- ✅ Comparaison avec autres modules
- ✅ Recommandations performance et sécurité

---

**Fin de la spécification MODULE_DG.md**

*Document créé le 30 janvier 2026 par expert en sécurité et architecture logicielle*
*Basé sur l'analyse complète du module DG du projet DRHAJS Dashboard*
*Version : 1.0.0*
