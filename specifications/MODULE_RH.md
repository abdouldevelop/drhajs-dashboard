# SPÉCIFICATION MODULE RH (RESSOURCES HUMAINES) - DRHAJS Dashboard

**Version** : 1.0
**Date** : 30 janvier 2026
**Statut** : Validé
**Rôles concernés** : RH, Admin

---

## 📋 TABLE DES MATIÈRES

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture du module](#2-architecture-du-module)
3. [Dashboard RH](#3-dashboard-rh)
4. [Gestion des agents](#4-gestion-des-agents)
5. [Suivi des absences](#5-suivi-des-absences)
6. [Gestion des retards](#6-gestion-des-retards)
7. [Suivi des missions](#7-suivi-des-missions)
8. [Validation des justificatifs](#8-validation-des-justificatifs)
9. [Agents en cours (temps réel)](#9-agents-en-cours-temps-réel)
10. [APIs et endpoints](#10-apis-et-endpoints)
11. [Règles métier](#11-règles-métier)
12. [Permissions et sécurité](#12-permissions-et-sécurité)
13. [Exports et impressions](#13-exports-et-impressions)
14. [Tests et validation](#14-tests-et-validation)

---

## 1. VUE D'ENSEMBLE

### 1.1 Objectif du module

Le module RH est le **cœur opérationnel** du système de gestion de pointage DRHAJS. Il permet aux Ressources Humaines de :
- Superviser la présence en temps réel
- Gérer le personnel (agents)
- Valider les justificatifs d'absence
- Suivre les retards et missions
- Générer des statistiques globales
- Accéder à l'historique des pointages

### 1.2 Périmètre fonctionnel

**8 pages principales** :
1. **Dashboard RH** - Vue d'ensemble avec statistiques globales
2. **Agents** - Liste complète des agents avec filtres
3. **Détail Agent** - Fiche individuelle + historique pointages
4. **Absents** - Liste des absences avec statut
5. **Retards** - Suivi des retards avec durée
6. **Missions** - Agents en déplacement professionnel
7. **Justificatifs** - Workflow de validation (critique)
8. **En cours** - Vue temps réel des agents présents

### 1.3 Rôles autorisés

- ✅ **RH** (Ressources Humaines) - Accès complet
- ✅ **Admin** - Accès complet

### 1.4 Technologies

- **Frontend** : React 19, React Router 7, Tailwind CSS
- **State** : React hooks (useState, useEffect, useMemo)
- **Composants** : Layout, DataTable, StatCard
- **API** : REST via `rhApi` (23+ méthodes)

---

## 2. ARCHITECTURE DU MODULE

### 2.1 Structure des fichiers

```
src/
├── pages/rh/
│   ├── RHDashboard.jsx        # Tableau de bord principal
│   ├── RHAgents.jsx            # Liste des agents
│   ├── RHAgentDetail.jsx       # Détail d'un agent
│   ├── RHAbsents.jsx           # Liste des absents
│   ├── RHRetards.jsx           # Liste des retards
│   ├── RHMissions.jsx          # Agents en mission
│   ├── RHJustificatifs.jsx     # Gestion des justificatifs
│   └── RHEnCours.jsx           # Temps réel - agents présents
├── services/
│   └── api.js                  # rhApi avec 23 méthodes
└── utils/
    └── constants.js            # Routes, permissions, config
```

### 2.2 Routes

```javascript
const RH_ROUTES = {
  RH_DASHBOARD: '/rh',
  RH_AGENTS: '/rh/agents',
  RH_AGENT_DETAIL: '/rh/agent/:matricule',
  RH_ABSENTS: '/rh/absents',
  RH_RETARDS: '/rh/retards',
  RH_MISSIONS: '/rh/missions',
  RH_JUSTIFICATIFS: '/rh/justificatifs',
  RH_EN_COURS: '/rh/en-cours'
};
```

### 2.3 Menu RH (Sidebar)

```javascript
MENU_CONFIG.rh = [
  { id: 'dashboard', label: 'Tableau de bord', path: '/rh', icon: 'LayoutDashboard' },
  { id: 'agents', label: 'Agents', path: '/rh/agents', icon: 'Users' },
  { id: 'justificatifs', label: 'Justificatifs', path: '/rh/justificatifs', icon: 'FileCheck' },
  { id: 'absents', label: 'Absences', path: '/rh/absents', icon: 'UserX' },
  { id: 'retards', label: 'Retards', path: '/rh/retards', icon: 'Clock' },
  { id: 'missions', label: 'Missions', path: '/rh/missions', icon: 'Briefcase' },
  { id: 'en-cours', label: 'En cours', path: '/rh/en-cours', icon: 'Activity' }
];
```

### 2.4 Composants réutilisés

- **Layout** : Wrapper avec sidebar + header
- **DataTable** : Tableau avec recherche, tri, pagination
- **StatCard** : Carte statistique avec icône et valeur
- **ProtectedRoute** : Protection par rôle

### 2.5 Flux de données

```
Page RH Component
    ↓
useEffect (mount + deps)
    ↓
rhApi.getXXX(params)
    ↓
fetchApi() → GET /api/rh/xxx
    ↓
Backend API (avec auth JWT)
    ↓
Response → setState
    ↓
Re-render avec données
```

---

## 3. DASHBOARD RH

**Route** : `/rh`
**Fichier** : `src/pages/rh/RHDashboard.jsx`

### 3.1 Objectif

Page d'accueil du module RH offrant une **vue d'ensemble globale** :
- Statistiques clés (5 cartes)
- Actions rapides (4 boutons)
- Visualisations graphiques (donut + barres)
- Tableau temps réel des agents présents

### 3.2 Statistiques principales (5 cartes)

#### 3.2.1 Total Agents
```javascript
{
  title: "Total Agents",
  value: stats.total_agents || 0,
  icon: "Users",
  color: "#49655a" (vert foncé)
}
```

#### 3.2.2 Présents
```javascript
{
  title: "Présents",
  value: stats.presents || 0,
  subtitle: `${stats.taux_presence || 0}% de présence`,
  icon: "UserCheck",
  color: "#4CAF50" (vert)
}
```

#### 3.2.3 Absents
```javascript
{
  title: "Absents",
  value: stats.absents || 0,
  subtitle: `${stats.absents_justifies || 0} justifiés`,
  icon: "UserX",
  color: "#c62828" (rouge)
}
```

#### 3.2.4 Moyenne Heures
```javascript
{
  title: "Moyenne heures",
  value: formatHeures(stats.moyenne_heures || 0), // Ex: "7h30"
  icon: "Clock",
  color: "#f39323" (orange)
}
```

#### 3.2.5 Total Heures
```javascript
{
  title: "Total heures",
  value: formatHeures(stats.total_heures || 0), // Ex: "3500h"
  icon: "Timer",
  color: "#2196F3" (bleu)
}
```

**Fonction utilitaire** :
```javascript
function formatHeures(totalMinutes) {
  const heures = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${heures}h${minutes}` : `${heures}h`;
}
```

### 3.3 Actions rapides (4 boutons)

Boutons cliquables redirigeant vers les pages dédiées avec compteur visible.

#### 3.3.1 Absents
```javascript
{
  label: "Absents",
  count: stats.absents || 0,
  subtitle: `${stats.absents_non_justifies || 0} non justifiés`,
  icon: "UserX",
  color: "#c62828" (rouge),
  path: "/rh/absents"
}
```

#### 3.3.2 Retards
```javascript
{
  label: "Retards",
  count: stats.retards || 0,
  icon: "Clock",
  color: "#f39323" (orange),
  path: "/rh/retards"
}
```

#### 3.3.3 Justificatifs
```javascript
{
  label: "Justificatifs",
  count: stats.justificatifs_en_attente || 0,
  icon: "FileCheck",
  color: "#2196F3" (bleu),
  path: "/rh/justificatifs",
  highlight: count > 0  // Ring bleu si en attente
}
```

**⚠️ Important** : Si `justificatifs_en_attente > 0`, ajouter un ring bleu autour du bouton pour attirer l'attention.

#### 3.3.4 Missions
```javascript
{
  label: "Missions",
  count: stats.en_mission || 0,
  icon: "Briefcase",
  color: "#9C27B0" (violet),
  path: "/rh/missions"
}
```

### 3.4 Visualisations graphiques

#### 3.4.1 Donut Chart (Taux de présence)

**Affichage** : Graphique circulaire (SVG) avec pourcentage au centre.

```javascript
const tauxPresence = stats.taux_presence || 0;
const tauxAbsence = 100 - tauxPresence;

// SVG Circle avec stroke-dasharray
<svg viewBox="0 0 36 36">
  {/* Cercle fond gris */}
  <path d="M18 2.0845..." fill="none" stroke="#e5e7eb" strokeWidth="3" />

  {/* Cercle présence vert */}
  <path
    d="M18 2.0845..."
    fill="none"
    stroke="#4CAF50"
    strokeWidth="3"
    strokeDasharray={`${tauxPresence} ${tauxAbsence}`}
  />

  {/* Texte central */}
  <text x="18" y="20.35" className="text-xl font-bold">
    {tauxPresence}%
  </text>
</svg>
```

**Légende** :
- Vert : Présents
- Rouge : Absents

#### 3.4.2 Répartition par Direction

**Affichage** : Liste des directions avec barres de progression.

```javascript
statsParDirection.map(dir => (
  <div key={dir.direction_id}>
    {/* Nom direction */}
    <div>{dir.direction_nom || dir.direction_code}</div>

    {/* Stats */}
    <div className="text-sm text-gray-500">
      {dir.presents} présents / {dir.total_agents || dir.effectif} agents
    </div>

    {/* Barre de progression double */}
    <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
      {/* Présents en vert */}
      <div
        className="h-full bg-green-500"
        style={{ width: `${(dir.presents / dir.total_agents) * 100}%` }}
      />

      {/* Absents en rouge */}
      <div
        className="h-full bg-red-500"
        style={{ width: `${(dir.absents / dir.total_agents) * 100}%` }}
      />
    </div>

    {/* Taux */}
    <div className="text-sm font-semibold">
      {dir.taux_presence || dir.taux}%
    </div>
  </div>
))
```

#### 3.4.3 Top 5 Directions (Meilleurs taux)

**Affichage** : Classement des 5 directions avec le meilleur taux de présence.

```javascript
const top5 = statsParDirection
  .sort((a, b) => (b.taux_presence || b.taux) - (a.taux_presence || a.taux))
  .slice(0, 5);

top5.map((dir, index) => (
  <div key={dir.direction_id} className="flex items-center gap-3">
    {/* Badge rang */}
    <div className="w-8 h-8 rounded-full bg-yellow-500 text-white">
      {index + 1}
    </div>

    {/* Nom */}
    <div className="flex-1">{dir.direction_nom}</div>

    {/* Taux */}
    <div className="font-bold text-green-600">
      {dir.taux_presence || dir.taux}%
    </div>
  </div>
))
```

### 3.5 Tableau temps réel des agents présents

**Affichage** : DataTable avec 8 colonnes.

| Colonne | Champ | Affichage | Couleur |
|---------|-------|-----------|---------|
| Agent | `nom_complet` + `matricule` | Nom (gras) + matricule (gris petit) | - |
| Direction | `direction` ou `direction_code` | Texte gris | - |
| Arrivée | `arrivee` ou `pointage_1` ou `heure_entree` | HH:MM | Vert #4CAF50 |
| Pause | `pause` ou `pointage_2` ou `heure_pause` | HH:MM ou "-" | Jaune #ffc107 |
| Retour | `retour` ou `pointage_3` ou `heure_retour` | HH:MM ou "-" | Bleu #2196F3 |
| Départ | `depart` ou `pointage_4` ou `heure_sortie` | HH:MM ou "-" | Rouge #c62828 |
| Total heures | `total_heures` | Format "Xh Ymin" | Violet #9C27B0 |
| Retard | `retard` ou `en_retard` ou `is_retard` | Badge "Oui"/"Non" | Orange/Vert |

**Actions ligne** :
- Clic sur ligne → `/rh/agent/:matricule`

### 3.6 Filtres et rafraîchissement

#### 3.6.1 Sélecteur de date
```javascript
<input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
  max={new Date().toISOString().split('T')[0]} // Date max = aujourd'hui
/>
```

#### 3.6.2 Bouton Actualiser
```javascript
<button onClick={loadData}>
  <RefreshIcon /> Actualiser
</button>
```

#### 3.6.3 Auto-refresh
```javascript
useEffect(() => {
  const interval = setInterval(() => {
    loadData();
  }, 30000); // 30 secondes

  return () => clearInterval(interval);
}, [selectedDate]);
```

### 3.7 APIs utilisées

| API | Endpoint | Params | Usage |
|-----|----------|--------|-------|
| `getGlobalStats` | `/api/rh/stats/globales?date=YYYY-MM-DD` | date | Stats 5 cartes + 4 actions |
| `getStatsByDirection` | `/api/rh/stats/par-direction?date=YYYY-MM-DD` | date | Graphiques par direction |
| `getPresents` | `/api/rh/presents?date=YYYY-MM-DD` | date | Tableau agents présents |

### 3.8 Gestion des erreurs

```javascript
try {
  const [stats, statsDir, presents] = await Promise.all([
    rhApi.getGlobalStats(date),
    rhApi.getStatsByDirection(date),
    rhApi.getPresents(date)
  ]);

  setStats(stats);
  setStatsParDirection(statsDir);
  setPresents(presents);
} catch (error) {
  console.error('Erreur chargement dashboard:', error);
  setError('Impossible de charger les données. Réessayez.');
}
```

---

## 4. GESTION DES AGENTS

### 4.1 Liste des agents

**Route** : `/rh/agents`
**Fichier** : `src/pages/rh/RHAgents.jsx`

#### 4.1.1 Objectif

Afficher la **liste complète des agents** avec leur statut de présence pour une date donnée, avec possibilité de filtrer par site.

#### 4.1.2 DataTable (7 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Code police, gris | ✅ |
| Site | `site` ou `site_code` | Texte gris | ✅ |
| Arrivée | `arrivee` | HH:MM vert si présent | ✅ |
| Départ | `depart` | HH:MM rouge si enregistré | ✅ |
| Statut | `statut` | Badge coloré | ✅ |
| Actions | - | Bouton "Voir détail" | ❌ |

#### 4.1.3 Statuts possibles

```javascript
const STATUT_CONFIG = {
  present: {
    label: 'Présent',
    color: 'bg-green-500 text-white'
  },
  absent: {
    label: 'Absent',
    color: 'bg-red-600 text-white'
  },
  retard: {
    label: 'Retard',
    color: 'bg-orange-500 text-white'
  },
  mission: {
    label: 'Mission',
    color: 'bg-blue-500 text-white'
  },
  en_cours: {
    label: 'En cours',
    color: 'bg-yellow-500 text-white'
  }
};
```

#### 4.1.4 Filtres

**Filtre date** :
```javascript
<input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

**Filtre site** :
```javascript
<select value={selectedSite} onChange={(e) => setSelectedSite(e.target.value)}>
  <option value="">Tous les sites</option>
  {sites.map(site => (
    <option key={site} value={site}>{site}</option>
  ))}
</select>
```

**Logique** : Sites extraits dynamiquement des données agents.
```javascript
const sites = [...new Set(agents.map(a => a.site || a.site_code))].filter(Boolean);
```

#### 4.1.5 Recherche

**Champs recherchés** : `nom_complet`, `matricule`, `site_code`

```javascript
const searchFields = ['nom_complet', 'matricule', 'site_code'];
```

#### 4.1.6 Actions

**Clic ligne ou bouton** → Navigation vers `/rh/agent/:matricule`

```javascript
const handleRowClick = (agent) => {
  navigate(`/rh/agent/${agent.matricule}`);
};
```

#### 4.1.7 API utilisée

```javascript
// Appel avec filtres
const agents = await rhApi.getAgents({
  date: selectedDate,
  site_code: selectedSite || undefined
});
```

**Endpoint** : `GET /api/rh/agents?date=YYYY-MM-DD&site_code=XXX`

---

### 4.2 Détail d'un agent

**Route** : `/rh/agent/:matricule`
**Fichier** : `src/pages/rh/RHAgentDetail.jsx`

#### 4.2.1 Objectif

Afficher les **informations détaillées** d'un agent et son **historique des pointages**.

#### 4.2.2 Layout

**Grille 3 colonnes** :
- Colonne 1 (1/3) : Carte "Informations agent"
- Colonnes 2-3 (2/3) : Tableau "Historique des pointages"

#### 4.2.3 Carte Informations

```javascript
<Card>
  <h3>Informations</h3>
  <div>
    <label>Nom complet</label>
    <p>{agent.nom_complet}</p>
  </div>
  <div>
    <label>Matricule</label>
    <p>{agent.matricule}</p>
  </div>
  <div>
    <label>Site</label>
    <p>{agent.site}</p>
  </div>
</Card>
```

#### 4.2.4 Historique des pointages

**Tableau 6 colonnes** :

| Colonne | Champ | Affichage | Couleur |
|---------|-------|-----------|---------|
| Date | `date` | DD/MM/YYYY | - |
| Arrivée | `arrivee` | HH:MM | Vert |
| Pause | `pause` | HH:MM | Jaune |
| Retour | `retour` | HH:MM | Bleu |
| Départ | `depart` | HH:MM | Rouge |
| Total | `total_heures` | Xh Ymin | Violet |

**Tri** : Décroissant par date (plus récent en haut)

#### 4.2.5 API utilisée

```javascript
const agentData = await rhApi.getAgent(matricule);

// Structure réponse
{
  agent: {
    nom_complet: string,
    matricule: string,
    site: string
  },
  pointages: [
    {
      date: "2026-01-30",
      arrivee: "08:05",
      pause: "12:30",
      retour: "13:45",
      depart: "17:15",
      total_heures: 485  // en minutes
    }
  ]
}
```

**Endpoint** : `GET /api/rh/agent/:matricule`

#### 4.2.6 Bouton Retour

```javascript
<button onClick={() => navigate(-1)}>
  ← Retour
</button>
```

#### 4.2.7 Export PDF (Fiche agent)

**Fonctionnalité** : Télécharger la fiche complète de l'agent en PDF.

```javascript
<button onClick={handleDownloadPDF}>
  <DownloadIcon /> Télécharger PDF
</button>

const handleDownloadPDF = async () => {
  try {
    const pdfUrl = await rhApi.getAgentFiche(matricule);
    window.open(pdfUrl, '_blank');
  } catch (error) {
    alert('Erreur téléchargement PDF');
  }
};
```

**Endpoint** : `GET /api/rh/agent/:matricule/fiche?token=<jwt>`

---

## 5. SUIVI DES ABSENCES

**Route** : `/rh/absents`
**Fichier** : `src/pages/rh/RHAbsents.jsx`

### 5.1 Objectif

Afficher la **liste des agents absents** pour une date donnée avec distinction entre absences justifiées, missions, et absences non justifiées.

### 5.2 DataTable (5 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Code police, gris | ✅ |
| Site | `site` | Texte gris | ✅ |
| Statut | `statut` | Badge coloré | ✅ |
| Motif | `motif_justification` ou `mission_objet` | Texte gris | ❌ |

### 5.3 Statuts d'absence

```javascript
const STATUT_ABSENT = {
  'JUSTIFIE': {
    label: 'Justifié',
    color: 'bg-green-500 text-white'
  },
  'EN MISSION': {
    label: 'En Mission',
    color: 'bg-blue-500 text-white'
  },
  'NON JUSTIFIE': {
    label: 'Non Justifié',
    color: 'bg-red-600 text-white'
  }
};
```

### 5.4 Filtre

**Sélecteur de date** (unique) :
```javascript
<input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

### 5.5 Recherche

**Champs** : `nom_complet`, `matricule`, `site`, `statut`

### 5.6 API utilisée

```javascript
const absents = await rhApi.getAbsents(selectedDate);
```

**Endpoint** : `GET /api/rh/absents?date=YYYY-MM-DD`

**Structure réponse** :
```javascript
[
  {
    nom_complet: "DOE John",
    matricule: "A12345",
    site: "Site Central",
    statut: "JUSTIFIE",
    motif_justification: "Congé maladie"
  },
  {
    nom_complet: "SMITH Jane",
    matricule: "B67890",
    site: "Site Nord",
    statut: "EN MISSION",
    mission_objet: "Formation Abidjan"
  }
]
```

### 5.7 Actions

Actuellement : Consultation uniquement (pas d'action spécifique).

Possible amélioration : Clic ligne → `/rh/agent/:matricule`

---

## 6. GESTION DES RETARDS

**Route** : `/rh/retards`
**Fichier** : `src/pages/rh/RHRetards.jsx`

### 6.1 Objectif

Afficher la **liste des agents en retard** pour une date donnée avec la durée du retard.

### 6.2 DataTable (6 colonnes)

| Colonne | Champ | Affichage | Couleur | Sortable |
|---------|-------|-----------|---------|----------|
| Agent | `nom_complet` | Nom en gras | - | ✅ |
| Matricule | `matricule` | Code police, gris | - | ✅ |
| Site | `site` | Texte gris | - | ✅ |
| Arrivée | `arrivee` | HH:MM centré | Orange | ✅ |
| Durée retard | `duree_retard` | Badge "X min" ou "Xh Ymin" | Orange | ✅ |
| Actions | - | Bouton "Voir détail" | - | ❌ |

### 6.3 Sous-titre dynamique

```javascript
<h2>
  Retards
  <span className="text-gray-500 ml-2">
    {retards.length} retard(s) ce jour
  </span>
</h2>
```

### 6.4 Badge durée retard

**Logique** :
```javascript
function formatDureeRetard(duree_minutes) {
  if (duree_minutes < 60) {
    return `${duree_minutes} min`;
  }
  const heures = Math.floor(duree_minutes / 60);
  const minutes = duree_minutes % 60;
  return minutes > 0 ? `${heures}h ${minutes}min` : `${heures}h`;
}
```

**Affichage** :
```javascript
<span className="px-2 py-1 bg-orange-500 text-white rounded-full text-xs">
  {formatDureeRetard(retard.duree_retard)}
</span>
```

### 6.5 Catégorisation des retards (optionnel)

```javascript
const RETARD_CATEGORIES = {
  LEGER: {
    min: 1,
    max: 30,
    label: 'Léger',
    color: 'bg-yellow-400'
  },
  MODERE: {
    min: 31,
    max: 60,
    label: 'Modéré',
    color: 'bg-orange-500'
  },
  IMPORTANT: {
    min: 61,
    max: Infinity,
    label: 'Important',
    color: 'bg-red-600'
  }
};

function getCategorieRetard(duree_minutes) {
  if (duree_minutes <= 30) return RETARD_CATEGORIES.LEGER;
  if (duree_minutes <= 60) return RETARD_CATEGORIES.MODERE;
  return RETARD_CATEGORIES.IMPORTANT;
}
```

### 6.6 Filtre

**Sélecteur de date** (unique) :
```javascript
<input type="date" value={selectedDate} onChange={handleDateChange} />
```

### 6.7 Recherche

**Champs** : `nom_complet`, `matricule`, `site`

### 6.8 Actions

**Bouton "Voir détail"** → Navigation vers `/rh/agent/:matricule`

```javascript
<button onClick={() => navigate(`/rh/agent/${retard.matricule}`)}>
  Voir détail
</button>
```

### 6.9 API utilisée

```javascript
const retards = await rhApi.getRetards(selectedDate);
```

**Endpoint** : `GET /api/rh/retards?date=YYYY-MM-DD`

**Structure réponse** :
```javascript
[
  {
    nom_complet: "DOE John",
    matricule: "A12345",
    site: "Site Central",
    arrivee: "08:25",
    duree_retard: 25  // en minutes
  }
]
```

---

## 7. SUIVI DES MISSIONS

**Route** : `/rh/missions`
**Fichier** : `src/pages/rh/RHMissions.jsx`

### 7.1 Objectif

Afficher la **liste des agents en mission** (déplacement professionnel) pour une date donnée.

### 7.2 DataTable (7 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_agent` | Nom en gras | ✅ |
| Matricule | `matricule` | Code police, gris | ✅ |
| Objet | `objet` | Raison de la mission | ✅ |
| Lieu | `lieu` | Destination, gris | ✅ |
| Début | `date_debut` | DD/MM/YYYY | ✅ |
| Fin | `date_fin` | DD/MM/YYYY | ✅ |
| Actions | - | Bouton "Voir agent" | ❌ |

### 7.3 Sous-titre dynamique

```javascript
<h2>
  Missions
  <span className="text-gray-500 ml-2">
    {missions.length} agent(s) en mission
  </span>
</h2>
```

### 7.4 Filtre

**Sélecteur de date** (unique) :
```javascript
<input type="date" value={selectedDate} onChange={handleDateChange} />
```

**Logique** : Affiche les missions actives à la date sélectionnée (date_debut <= selectedDate <= date_fin).

### 7.5 Recherche

**Champs** : `nom_agent`, `matricule`, `objet`, `lieu`

### 7.6 Actions

**Bouton "Voir agent"** → Navigation vers `/rh/agent/:matricule`

```javascript
<button onClick={() => navigate(`/rh/agent/${mission.matricule}`)}>
  Voir agent
</button>
```

### 7.7 API utilisée

```javascript
const missions = await rhApi.getMissions(selectedDate);
```

**Endpoint** : `GET /api/rh/missions?date=YYYY-MM-DD`

**Structure réponse** :
```javascript
[
  {
    nom_agent: "DOE John",
    matricule: "A12345",
    objet: "Formation SSI Abidjan",
    lieu: "Abidjan, Plateau",
    date_debut: "2026-01-28",
    date_fin: "2026-01-31"
  }
]
```

### 7.8 Indicateurs visuels

**Badge durée** (optionnel) :
```javascript
function calculerDuree(date_debut, date_fin) {
  const debut = new Date(date_debut);
  const fin = new Date(date_fin);
  const jours = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24)) + 1;
  return `${jours} jour(s)`;
}

<span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
  {calculerDuree(mission.date_debut, mission.date_fin)}
</span>
```

---

## 8. VALIDATION DES JUSTIFICATIFS

**Route** : `/rh/justificatifs`
**Fichier** : `src/pages/rh/RHJustificatifs.jsx`

### 8.1 Objectif

Gérer le **workflow de validation des justificatifs** d'absence soumis par les directeurs ou secrétaires.

**C'est la fonctionnalité la plus critique du module RH.**

### 8.2 Système de filtrage par statut (3 onglets)

```javascript
const STATUTS = [
  { id: 'en_attente', label: 'En attente', color: 'yellow', icon: 'Clock' },
  { id: 'valide', label: 'Validé', color: 'green', icon: 'Check' },
  { id: 'rejete', label: 'Rejeté', color: 'red', icon: 'X' }
];
```

**Affichage** :
```javascript
<div className="flex gap-4 mb-6">
  {STATUTS.map(statut => (
    <button
      key={statut.id}
      onClick={() => setActiveTab(statut.id)}
      className={activeTab === statut.id ? 'active' : ''}
    >
      <Icon name={statut.icon} />
      {statut.label}
      <span className="badge">{counts[statut.id] || 0}</span>
    </button>
  ))}
</div>
```

**Compteurs dynamiques** : Chaque onglet affiche le nombre de justificatifs dans ce statut.

### 8.3 DataTable dynamique

**Colonnes communes (6)** :

| Colonne | Champ | Affichage |
|---------|-------|-----------|
| Agent | `agent_nom` + `matricule_agent` | Nom (gras) + matricule (gris petit) |
| Type | `type` | Type de justificatif |
| Période | `date_debut` + `date_fin` | "DD/MM → DD/MM" |
| Motif | `motif_libelle` | Libellé du motif |
| Soumis par | `soumis_par_nom` | Nom du soumetteur, gris |
| Statut | `statut` | Badge coloré |

**Colonne Actions (uniquement si `activeTab === 'en_attente'`)** :

```javascript
{activeTab === 'en_attente' && (
  <td>
    <button
      onClick={() => handleValider(justif.id)}
      className="btn-success"
    >
      ✓ Valider
    </button>
    <button
      onClick={() => handleRejeter(justif.id)}
      className="btn-danger"
    >
      ✗ Rejeter
    </button>
  </td>
)}
```

### 8.4 Workflow de validation

#### 8.4.1 Valider un justificatif

```javascript
async function handleValider(justificatifId) {
  const confirmation = window.confirm(
    'Êtes-vous sûr de vouloir valider ce justificatif ?'
  );

  if (!confirmation) return;

  try {
    await rhApi.validerJustificatif(justificatifId);

    // Notification succès
    toast.success('Justificatif validé avec succès');

    // Recharger la liste
    loadJustificatifs();
  } catch (error) {
    console.error('Erreur validation:', error);
    toast.error('Erreur lors de la validation');
  }
}
```

**API** : `PATCH /api/rh/justificatifs/:id/valider`

**Actions backend** :
1. Mettre à jour `statut = 'valide'`
2. Enregistrer `valide_par_id` (userId RH)
3. Enregistrer `valide_le` (timestamp)
4. Logger l'action
5. (Optionnel) Envoyer notification email au soumetteur

#### 8.4.2 Rejeter un justificatif

```javascript
async function handleRejeter(justificatifId) {
  const motif = window.prompt(
    'Veuillez indiquer le motif du rejet :'
  );

  if (!motif || motif.trim() === '') {
    toast.warning('Rejet annulé : motif requis');
    return;
  }

  try {
    await rhApi.rejeterJustificatif(justificatifId, motif);

    toast.success('Justificatif rejeté');

    loadJustificatifs();
  } catch (error) {
    console.error('Erreur rejet:', error);
    toast.error('Erreur lors du rejet');
  }
}
```

**API** : `PATCH /api/rh/justificatifs/:id/rejeter`

**Body** :
```json
{
  "motif": "Pièce justificative manquante"
}
```

**Actions backend** :
1. Mettre à jour `statut = 'rejete'`
2. Enregistrer `rejete_par_id` (userId RH)
3. Enregistrer `rejete_le` (timestamp)
4. Enregistrer `motif_rejet`
5. Logger l'action
6. Envoyer notification email au soumetteur avec motif

### 8.5 Badges de statut

```javascript
const STATUT_BADGES = {
  en_attente: {
    label: 'En attente',
    className: 'bg-yellow-400 text-white'
  },
  valide: {
    label: 'Validé',
    className: 'bg-green-500 text-white'
  },
  rejete: {
    label: 'Rejeté',
    className: 'bg-red-600 text-white'
  }
};

<span className={`px-2 py-1 rounded text-xs ${STATUT_BADGES[statut].className}`}>
  {STATUT_BADGES[statut].label}
</span>
```

### 8.6 Filtres et recherche

**Filtre** : Onglets de statut (en_attente, valide, rejete)

**Recherche** : `agent_nom`, `matricule_agent`, `type`, `motif_libelle`, `soumis_par_nom`

### 8.7 API utilisée

#### GET - Liste des justificatifs
```javascript
const justificatifs = await rhApi.getJustificatifs({ statut: activeTab });
```

**Endpoint** : `GET /api/rh/justificatifs?statut=en_attente`

#### PATCH - Valider
```javascript
await rhApi.validerJustificatif(id);
```

**Endpoint** : `PATCH /api/rh/justificatifs/:id/valider`

#### PATCH - Rejeter
```javascript
await rhApi.rejeterJustificatif(id, motif);
```

**Endpoint** : `PATCH /api/rh/justificatifs/:id/rejeter`

**Body** : `{ "motif": "..." }`

### 8.8 Structure des données

**Justificatif** :
```javascript
{
  id: "uuid",
  agent_nom: "DOE John",
  matricule_agent: "A12345",
  type: "Congé maladie",
  date_debut: "2026-01-28",
  date_fin: "2026-01-30",
  motif_libelle: "Grippe",
  soumis_par_nom: "MANAGER Jane",
  soumis_le: "2026-01-27T10:30:00Z",
  statut: "en_attente",

  // Si validé
  valide_par_nom: "RH Admin",
  valide_le: "2026-01-28T09:00:00Z",

  // Si rejeté
  rejete_par_nom: "RH Admin",
  rejete_le: "2026-01-28T09:00:00Z",
  motif_rejet: "Certificat médical non fourni"
}
```

### 8.9 Indicateur dashboard

**⚠️ Important** : Le compteur `justificatifs_en_attente` du dashboard RH doit être mis en évidence visuellement.

```javascript
// Sur RHDashboard.jsx
<button
  onClick={() => navigate('/rh/justificatifs')}
  className={stats.justificatifs_en_attente > 0 ? 'ring-2 ring-blue-500' : ''}
>
  <FileCheckIcon />
  Justificatifs
  <span className="badge">{stats.justificatifs_en_attente || 0}</span>
</button>
```

**But** : Attirer l'attention du RH sur les justificatifs en attente.

---

## 9. AGENTS EN COURS (TEMPS RÉEL)

**Route** : `/rh/en-cours`
**Fichier** : `src/pages/rh/RHEnCours.jsx`

### 9.1 Objectif

Afficher une **vue temps réel** des agents actuellement présents sur leur lieu de travail.

### 9.2 Affichage

**Format** : Grille de cartes (responsive)
- Mobile : 1 colonne
- Tablette : 2 colonnes
- Desktop : 3 colonnes

**Carte agent** :
```javascript
<div className="card p-4 border rounded-lg">
  {/* Nom */}
  <h3 className="font-bold text-lg">{agent.nom_complet}</h3>

  {/* Matricule */}
  <p className="text-sm text-gray-500">{agent.matricule}</p>

  {/* Badge statut */}
  <span className="px-2 py-1 bg-green-500 text-white rounded text-xs">
    En cours
  </span>

  {/* Arrivée */}
  <div className="mt-2">
    <span className="text-green-600 font-semibold">
      Arrivée : {agent.arrivee}
    </span>
  </div>

  {/* Site */}
  <p className="text-sm text-gray-500 mt-1">
    Site : {agent.site_code}
  </p>
</div>
```

### 9.3 Compteur

```javascript
<h2>
  Agents en cours
  <span className="text-gray-500 ml-2">
    {agentsEnCours.length} agent(s) actuellement présent(s)
  </span>
</h2>
```

### 9.4 Rafraîchissement automatique

```javascript
useEffect(() => {
  loadAgentsEnCours();

  const interval = setInterval(() => {
    loadAgentsEnCours();
  }, 30000); // 30 secondes

  return () => clearInterval(interval);
}, []);
```

### 9.5 Bouton Actualiser

```javascript
<button onClick={loadAgentsEnCours}>
  <RefreshIcon /> Actualiser
</button>
```

### 9.6 Message vide

```javascript
{agentsEnCours.length === 0 && (
  <div className="text-center py-12 text-gray-500">
    <UserXIcon className="mx-auto h-12 w-12 mb-4" />
    <p>Aucun agent présent actuellement</p>
  </div>
)}
```

### 9.7 API utilisée

```javascript
const agentsEnCours = await rhApi.getEnCours();
```

**Endpoint** : `GET /api/rh/en-cours`

**Structure réponse** :
```javascript
[
  {
    nom_complet: "DOE John",
    matricule: "A12345",
    arrivee: "08:05",
    site_code: "CENTRAL"
  }
]
```

**Critère backend** : Agent ayant pointé arrivée mais pas encore départ pour la journée en cours.

---

## 10. APIS ET ENDPOINTS

### 10.1 Base URL

```
https://api-pointage.stats.ci
```

### 10.2 Authentication

Toutes les requêtes nécessitent un JWT Bearer token :

```javascript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

### 10.3 Liste complète des endpoints RH

#### 10.3.1 Statistiques

| Méthode | Endpoint | Params | Description |
|---------|----------|--------|-------------|
| GET | `/api/rh/stats/globales` | `?date=YYYY-MM-DD` | Statistiques globales |
| GET | `/api/rh/stats/par-direction` | `?date=YYYY-MM-DD` | Stats par direction |
| GET | `/api/rh/stats/par-site` | `?date=YYYY-MM-DD` | Stats par site |
| GET | `/api/rh/statistiques/:date` | date | Stats détaillées (legacy) |
| GET | `/api/rh/dashboard` | `?date=YYYY-MM-DD` | Dashboard complet (legacy) |

**Réponse stats globales** :
```json
{
  "success": true,
  "data": {
    "total_agents": 450,
    "presents": 380,
    "absents": 70,
    "absents_justifies": 50,
    "absents_non_justifies": 20,
    "retards": 15,
    "en_mission": 25,
    "justificatifs_en_attente": 8,
    "taux_presence": 84.44,
    "moyenne_heures": 450,
    "total_heures": 171000
  }
}
```

#### 10.3.2 Agents

| Méthode | Endpoint | Params | Description |
|---------|----------|--------|-------------|
| GET | `/api/rh/agents` | `?date=YYYY-MM-DD&site_code=XXX` | Liste des agents |
| GET | `/api/rh/agent/:matricule` | matricule | Détail agent + pointages |
| GET | `/api/rh/agent/:matricule/fiche` | `?token=jwt` | PDF fiche agent |

**Réponse liste agents** :
```json
{
  "success": true,
  "data": {
    "agents": [
      {
        "nom_complet": "DOE John",
        "matricule": "A12345",
        "site": "Site Central",
        "site_code": "CENTRAL",
        "statut": "present",
        "arrivee": "08:05",
        "depart": null,
        "total_heures": 0
      }
    ]
  }
}
```

**Réponse détail agent** :
```json
{
  "success": true,
  "data": {
    "agent": {
      "nom_complet": "DOE John",
      "matricule": "A12345",
      "site": "Site Central"
    },
    "pointages": [
      {
        "date": "2026-01-30",
        "arrivee": "08:05",
        "pause": "12:30",
        "retour": "13:45",
        "depart": "17:15",
        "total_heures": 485
      }
    ]
  }
}
```

#### 10.3.3 Listes spécifiques

| Méthode | Endpoint | Params | Description |
|---------|----------|--------|-------------|
| GET | `/api/rh/absents` | `?date=YYYY-MM-DD` | Liste des absents |
| GET | `/api/rh/retards` | `?date=YYYY-MM-DD` | Liste des retards |
| GET | `/api/rh/missions` | `?date=YYYY-MM-DD` | Agents en mission |
| GET | `/api/rh/presents` | `?date=YYYY-MM-DD` | Agents présents |
| GET | `/api/rh/en-cours` | - | Agents en cours (temps réel) |

#### 10.3.4 Justificatifs

| Méthode | Endpoint | Params/Body | Description |
|---------|----------|-------------|-------------|
| GET | `/api/rh/justificatifs` | `?statut=en_attente\|valide\|rejete` | Liste justificatifs |
| GET | `/api/rh/justificatifs/:id` | id | Détail justificatif |
| POST | `/api/rh/justificatifs` | JSON body | Créer justificatif (RH) |
| PATCH | `/api/rh/justificatifs/:id/valider` | id | Valider justificatif |
| PATCH | `/api/rh/justificatifs/:id/rejeter` | `{"motif": "..."}` | Rejeter justificatif |

**Réponse liste justificatifs** :
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "agent_nom": "DOE John",
      "matricule_agent": "A12345",
      "type": "Congé maladie",
      "date_debut": "2026-01-28",
      "date_fin": "2026-01-30",
      "motif_libelle": "Grippe",
      "soumis_par_nom": "MANAGER Jane",
      "soumis_le": "2026-01-27T10:30:00Z",
      "statut": "en_attente"
    }
  ]
}
```

#### 10.3.5 Activité (non visible UI)

| Méthode | Endpoint | Params | Description |
|---------|----------|--------|-------------|
| GET | `/api/rh/activite` | `?limit=20` | Feed d'activité récente |

### 10.4 Gestion des erreurs API

**Pattern commun** :
```javascript
try {
  const response = await fetchApi(endpoint);
  const data = extractData(response);
  return data;
} catch (error) {
  console.error('Erreur API:', error);
  throw error;
}
```

**Extraction flexible** :
```javascript
function extractData(response, isArray = true) {
  if (!response) return isArray ? [] : null;
  if (Array.isArray(response)) return response;
  if (response.data) {
    if (Array.isArray(response.data)) return response.data;
    if (response.data.agents) return response.data.agents;
    return response.data;
  }
  return isArray ? [] : null;
}
```

**Codes d'erreur** :

| Code | Signification | Action |
|------|--------------|--------|
| 401 | Token expiré | Auto-refresh + retry |
| 403 | Accès refusé | Afficher message erreur |
| 404 | Ressource introuvable | Afficher message "Non trouvé" |
| 500 | Erreur serveur | Afficher message + bouton retry |

---

## 11. RÈGLES MÉTIER

### 11.1 Calcul du taux de présence

```javascript
taux_presence = (presents / total_agents) * 100
```

**Arrondi** : 2 décimales

### 11.2 Catégorisation des retards

| Catégorie | Durée | Couleur | Sévérité |
|-----------|-------|---------|----------|
| Léger | 1-30 min | Jaune | Faible |
| Modéré | 31-60 min | Orange | Moyenne |
| Important | > 60 min | Rouge | Élevée |

### 11.3 Statuts d'agent

```javascript
const STATUT_PRIORITE = {
  present: 1,
  en_cours: 2,
  retard: 3,
  mission: 4,
  absent: 5
};
```

**Logique** :
- Si pointage arrivée ET départ → `present`
- Si pointage arrivée SANS départ → `en_cours`
- Si retard détecté → `retard`
- Si mission active → `mission`
- Sinon → `absent`

### 11.4 Calcul total heures

```javascript
total_heures = (depart - arrivee) - (retour - pause)
```

**Unité** : Minutes

**Conversion affichage** :
```javascript
function formatHeures(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}
```

### 11.5 Workflow justificatif

```
État initial: En attente
    ├─ Action RH: Valider
    │  └─ État final: Validé
    │     └─ Absence devient "Justifiée"
    │
    └─ Action RH: Rejeter (avec motif)
       └─ État final: Rejeté
          └─ Absence reste "Non justifiée"
```

**Règles** :
1. Seul le RH peut valider/rejeter
2. Une fois validé ou rejeté, le justificatif ne peut plus être modifié (immutable)
3. Le rejet nécessite un motif obligatoire
4. Notification email systématique au soumetteur

### 11.6 Missions

**Critère** : Agent considéré en mission si :
```javascript
date_debut <= date_actuelle <= date_fin
```

**Impact** :
- Agent comptabilisé dans "En mission"
- Absence considérée comme justifiée
- N'apparaît pas dans la liste des absents non justifiés

### 11.7 Périodes de données

**Date par défaut** : Date du jour (aujourd'hui)

**Date max sélectionnable** : Date du jour (pas de dates futures)

**Historique** : Pas de limite (dépend du backend)

### 11.8 Rafraîchissement automatique

**Pages concernées** :
- Dashboard RH : 30 secondes
- En cours : 30 secondes

**Autres pages** : Manuel (bouton Actualiser)

---

## 12. PERMISSIONS ET SÉCURITÉ

### 12.1 Contrôle d'accès

**Rôles autorisés** : `RH`, `ADMIN`

**Protection route** :
```javascript
<ProtectedRoute allowedRoles={['rh', 'admin']}>
  <RHDashboard />
</ProtectedRoute>
```

### 12.2 Permissions spécifiques

| Action | Permission | Rôles |
|--------|-----------|-------|
| Voir dashboard RH | `VIEW_GLOBAL_STATS` | RH, DG, Admin |
| Voir liste agents | `VIEW_AGENT_NAMES` | RH, Directeur, Secrétaire, Admin |
| Voir détail agent | `VIEW_AGENT_DETAIL` | RH, Directeur, Admin |
| Voir justificatifs | `VIEW_JUSTIFICATIFS` | RH, Directeur, Secrétaire |
| Valider justificatifs | `VALIDATE_JUSTIFICATIFS` | **RH uniquement** |
| Télécharger fiche PDF | `PRINT_AGENT_PDF` | RH, Directeur, Admin |

### 12.3 Sécurisation API

**Backend doit vérifier** :
1. Token JWT valide
2. Rôle de l'utilisateur
3. Permissions spécifiques
4. Appartenance à la direction (si applicable)

**Exemple** :
```javascript
// Middleware backend
function checkRHPermission(req, res, next) {
  if (!['rh', 'admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé'
    });
  }
  next();
}
```

### 12.4 Audit trail

**Actions à logger** :
- ✅ Validation justificatif (userId, justifId, timestamp)
- ✅ Rejet justificatif (userId, justifId, motif, timestamp)
- ✅ Consultation détail agent (userId, matricule, timestamp)
- ✅ Téléchargement PDF fiche (userId, matricule, timestamp)

**Structure log** :
```javascript
{
  timestamp: "2026-01-30T10:30:00Z",
  userId: "uuid",
  userRole: "rh",
  action: "VALIDATE_JUSTIFICATIF",
  resource: "justificatif:uuid",
  details: {
    justificatifId: "uuid",
    agentMatricule: "A12345"
  }
}
```

---

## 13. EXPORTS ET IMPRESSIONS

### 13.1 Export PDF - Fiche Agent

**Fonctionnalité** : Télécharger la fiche complète d'un agent en PDF.

**Déclenchement** :
- Depuis `/rh/agent/:matricule`
- Bouton "Télécharger PDF"

**API** :
```javascript
const pdfUrl = await rhApi.getAgentFiche(matricule);
window.open(pdfUrl, '_blank');
```

**Endpoint** : `GET /api/rh/agent/:matricule/fiche?token={jwt}`

**Contenu PDF** :
- Informations personnelles (nom, matricule, site, direction)
- Photo (si disponible)
- Historique des pointages (30 derniers jours)
- Statistiques (taux présence, retards, absences)
- QR code (optionnel)

**Format** : PDF A4, généré côté backend (ex: PDFKit, Puppeteer)

### 13.2 Exports Excel (non implémenté)

**Suggestion future** :
- Export liste agents
- Export absents
- Export retards
- Export missions
- Export justificatifs

**Format** : XLSX avec librairie `xlsx` ou `exceljs`

### 13.3 Impression navigateur

**Fonctionnalité** : Impression directe via `window.print()`

**Pages concernées** : Toutes (avec CSS print-friendly)

**CSS recommandé** :
```css
@media print {
  .no-print {
    display: none;
  }
  .sidebar {
    display: none;
  }
  table {
    page-break-inside: avoid;
  }
}
```

---

## 14. TESTS ET VALIDATION

### 14.1 Tests fonctionnels

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| RH01 | Accès dashboard RH avec rôle RH | Affichage stats + graphiques |
| RH02 | Accès dashboard RH avec rôle Directeur | Erreur 403 / Redirect |
| RH03 | Sélection date dashboard | Mise à jour stats pour date sélectionnée |
| RH04 | Clic bouton "Absents" | Redirect vers /rh/absents |
| RH05 | Clic bouton "Justificatifs" avec 5 en attente | Redirect + onglet "En attente" actif |
| RH06 | Auto-refresh dashboard après 30s | Données mises à jour automatiquement |
| RH07 | Filtrage agents par site | Liste filtrée correctement |
| RH08 | Recherche agent par nom | Résultats pertinents |
| RH09 | Clic sur agent dans liste | Redirect vers /rh/agent/:matricule |
| RH10 | Affichage détail agent | Infos + historique pointages |
| RH11 | Téléchargement PDF fiche agent | PDF téléchargé et ouvert |
| RH12 | Liste absents avec filtre date | Absents pour date sélectionnée |
| RH13 | Liste retards avec durée affichée | Durées correctes (format lisible) |
| RH14 | Liste missions avec dates | Missions actives à date sélectionnée |
| RH15 | Onglet "En attente" justificatifs | Affichage boutons Valider/Rejeter |
| RH16 | Validation justificatif | Confirmation + API call + refresh liste |
| RH17 | Rejet justificatif sans motif | Alerte "Motif requis" |
| RH18 | Rejet justificatif avec motif | API call + refresh + statut "Rejeté" |
| RH19 | Onglet "Validé" justificatifs | Pas de boutons actions |
| RH20 | Agents en cours temps réel | Affichage cartes + auto-refresh 30s |
| RH21 | Agents en cours vide | Message "Aucun agent présent" |

### 14.2 Tests de performance

**Métriques cibles** :

| Métrique | Cible | Mesure |
|----------|-------|--------|
| Chargement dashboard | < 2s | Time to interactive |
| Chargement liste agents (100 agents) | < 1s | API response + render |
| Auto-refresh dashboard | < 500ms | API response |
| Recherche dans DataTable | < 100ms | Filtre côté client |
| Téléchargement PDF | < 3s | Génération backend + download |

**Outils** :
- Chrome DevTools (Performance tab)
- Lighthouse
- React DevTools Profiler

### 14.3 Tests de sécurité

**Scénarios** :

| Test | Description | Résultat attendu |
|------|-------------|------------------|
| SEC01 | Accès RH sans token | 401 Unauthorized |
| SEC02 | Accès RH avec token expiré | Auto-refresh ou redirect login |
| SEC03 | Accès RH avec rôle Vigile | 403 Forbidden |
| SEC04 | Validation justificatif par Directeur | 403 Forbidden (RH only) |
| SEC05 | Injection XSS dans recherche | Échappement automatique React |
| SEC06 | Manipulation matricule URL | Validation backend + 404 si inexistant |

### 14.4 Tests d'intégration

**Backend ↔ Frontend** :

| API | Test | Validation |
|-----|------|-----------|
| `/api/rh/stats/globales` | Appel avec date valide | Retour stats complètes |
| `/api/rh/agents` | Appel avec site_code | Filtre appliqué |
| `/api/rh/justificatifs/:id/valider` | PATCH avec token RH | Statut mis à jour |
| `/api/rh/agent/:matricule/fiche` | GET avec token | PDF généré |

**Cas limites** :

| Cas | Comportement attendu |
|-----|---------------------|
| Aucun agent présent | Message vide affiché |
| Date future sélectionnée | Bloqué côté UI (max=today) |
| API timeout (> 30s) | Message erreur + retry |
| Justificatif déjà validé | Erreur backend "Déjà traité" |

---

## 15. AMÉLIORATIONS FUTURES

### 15.1 Fonctionnalités suggérées

**Haute priorité** :

1. **Notifications push** : Alerte temps réel quand nouveau justificatif en attente
2. **Export Excel** : Export listes agents, absents, retards
3. **Filtres avancés** : Multi-critères (direction, service, site)
4. **Graphiques interactifs** : Chart.js ou Recharts pour visualisations
5. **Commentaires justificatifs** : Fil de discussion sur chaque justificatif

**Moyenne priorité** :

6. **Historique modifications** : Qui a validé/rejeté quoi et quand
7. **Rapports automatisés** : Génération PDF rapport mensuel
8. **Alertes email** : Notification auto aux RH si > 5 justificatifs en attente
9. **Statistiques comparatives** : Évolution mois par mois
10. **Dashboard personnalisable** : Réorganisation des widgets

**Basse priorité** :

11. **Mode sombre** : Support dark mode
12. **Raccourcis clavier** : Productivité RH
13. **Favoris** : Agents favoris en accès rapide
14. **Notes internes** : Annotations privées RH

### 15.2 Optimisations techniques

**Performance** :

- Pagination côté serveur (actuellement côté client)
- Cache Redis pour stats globales (invalidation 1 min)
- Lazy loading composants (React.lazy)
- Virtualisation tableaux longs (react-window)

**UX** :

- Skeleton loaders pendant chargement
- Toast notifications (react-toastify)
- Modal de confirmation personnalisées (react-modal)
- Animations transitions (framer-motion)

**Code** :

- Tests unitaires (Jest + React Testing Library)
- Tests E2E (Playwright)
- Storybook pour composants
- TypeScript migration

---

## 16. DIAGRAMMES

### 16.1 Architecture Module RH

```
┌─────────────────────────────────────────────────────────┐
│                    MODULE RH                            │
├─────────────────────────────────────────────────────────┤
│  UI Layer                                               │
│  ├─ RHDashboard (Stats + Actions + Graphiques)        │
│  ├─ RHAgents (Liste + Filtres)                        │
│  ├─ RHAgentDetail (Fiche + Historique)                │
│  ├─ RHAbsents (Liste absences)                        │
│  ├─ RHRetards (Liste retards)                         │
│  ├─ RHMissions (Liste missions)                       │
│  ├─ RHJustificatifs (Workflow validation)             │
│  └─ RHEnCours (Temps réel)                            │
├─────────────────────────────────────────────────────────┤
│  Components Layer                                       │
│  ├─ Layout (Sidebar + Header)                         │
│  ├─ DataTable (Search + Sort + Pagination)            │
│  ├─ StatCard (Icône + Valeur + Couleur)              │
│  └─ ProtectedRoute (Auth + RBAC)                      │
├─────────────────────────────────────────────────────────┤
│  Services Layer                                         │
│  ├─ rhApi (23 méthodes)                               │
│  ├─ fetchApi (Auto-refresh token)                     │
│  └─ storage (localStorage)                            │
├─────────────────────────────────────────────────────────┤
│  Backend API                                            │
│  └─ https://api-pointage.stats.ci/api/rh/*            │
└─────────────────────────────────────────────────────────┘
```

### 16.2 Workflow Justificatif

```
┌──────────────────┐
│  Directeur/Sec   │
│  soumet          │
│  justificatif    │
└────────┬─────────┘
         │
         v
┌────────────────────┐
│  Statut:           │
│  EN ATTENTE        │
│  (badge jaune)     │
└────────┬───────────┘
         │
         v
┌────────────────────┐
│  RH voit sur       │
│  dashboard         │
│  (compteur + ring) │
└────────┬───────────┘
         │
         v
┌────────────────────────────┐
│  RH accède page            │
│  /rh/justificatifs         │
│  Onglet "En attente"       │
└────────┬───────────────────┘
         │
         v
┌────────────────────────────┐
│  RH clique action          │
├────────┬───────────────────┤
│        │                   │
│   ✓ Valider          ✗ Rejeter
│        │                   │
│        v                   v
│  ┌─────────────┐    ┌──────────────┐
│  │ Confirmation│    │ Prompt motif │
│  └──────┬──────┘    └──────┬───────┘
│         │                  │
│         v                  v
│  ┌─────────────┐    ┌──────────────┐
│  │ API PATCH   │    │ API PATCH    │
│  │ /valider    │    │ /rejeter     │
│  └──────┬──────┘    └──────┬───────┘
│         │                  │
│         v                  v
│  ┌─────────────┐    ┌──────────────┐
│  │ STATUT:     │    │ STATUT:      │
│  │ VALIDÉ      │    │ REJETÉ       │
│  │ (vert)      │    │ (rouge)      │
│  └──────┬──────┘    └──────┬───────┘
│         │                  │
│         └──────┬───────────┘
│                v
│       ┌─────────────────┐
│       │ Notification    │
│       │ email soumetteur│
│       └─────────────────┘
└────────────────────────────┘
```

---

## RÉSUMÉ CONFIGURATION MODULE RH

```
┌────────────────────────────────────────────────────────┐
│  MODULE RH - CONFIGURATION FINALE                      │
├────────────────────────────────────────────────────────┤
│  Nombre de pages:              8                       │
│  Rôles autorisés:              RH, Admin               │
│  Endpoints API:                23+                     │
│  Auto-refresh:                 30 secondes             │
│  Pagination par défaut:        15 lignes               │
│  Format dates:                 YYYY-MM-DD (ISO)        │
│  Format heures:                HH:MM                   │
│  Export PDF:                   ✅ Fiche agent          │
│  Export Excel:                 ❌ À implémenter        │
│  Notifications:                ❌ À implémenter        │
│  Temps réel:                   ✅ Dashboard + En cours │
│  Recherche:                    ✅ Toutes DataTables    │
│  Tri colonnes:                 ✅ Asc/Desc             │
├────────────────────────────────────────────────────────┤
│  Fonctionnalité Critique:                              │
│  ✅ VALIDATION JUSTIFICATIFS (RH uniquement)           │
│     - Confirmation obligatoire                         │
│     - Motif requis pour rejet                          │
│     - Notification soumetteur                          │
│     - Audit trail complet                              │
└────────────────────────────────────────────────────────┘
```

---

**Document validé le** : 30 janvier 2026
**Prochaine révision** : Après implémentation Phase 1
**Contact** : Équipe DRHAJS

---

*FIN DU DOCUMENT - MODULE RH*
