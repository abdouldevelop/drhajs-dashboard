# SPÉCIFICATION MODULE DIRECTEUR - DRHAJS Dashboard

**Version** : 1.1
**Date** : 08 février 2026
**Statut** : Validé
**Rôle concerné** : Directeur

---

## 📋 TABLE DES MATIÈRES

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture du module](#2-architecture-du-module)
3. [Dashboard Directeur](#3-dashboard-directeur)
4. [Gestion des agents](#4-gestion-des-agents)
5. [Suivi des absences](#5-suivi-des-absences)
6. [Gestion des retards](#6-gestion-des-retards)
7. [Suivi des missions](#7-suivi-des-missions)
8. [Gestion des justificatifs](#8-gestion-des-justificatifs)
9. [APIs et endpoints](#9-apis-et-endpoints)
10. [Périmètre et restrictions](#10-périmètre-et-restrictions)
11. [Comparaison avec le module RH](#11-comparaison-avec-le-module-rh)
12. [Sécurité](#12-sécurité)
13. [Tests et validation](#13-tests-et-validation)

---

## 1. VUE D'ENSEMBLE

### 1.1 Objectif du module

Le module Directeur permet aux **gestionnaires de direction** de superviser et gérer uniquement les agents de leur direction. C'est un sous-ensemble fonctionnel du module RH avec des restrictions de périmètre et de permissions.

### 1.2 Périmètre fonctionnel

**7 pages principales** :
1. **Dashboard Directeur** - Vue d'ensemble de sa direction
2. **Agents** - Liste des agents de sa direction
3. **Détail Agent** - Fiche individuelle + historique
4. **Absents** - Liste des absences
5. **Retards** - Suivi des retards
6. **Missions** - Agents en déplacement
7. **Justificatifs** - Soumission et suivi des justificatifs ⭐

### 1.3 Rôle autorisé

- ✅ **Directeur** uniquement - Accès limité à sa direction

### 1.4 Périmètre de visibilité

**🔒 RESTRICTION CRITIQUE** : Le Directeur ne peut voir et gérer QUE les données de sa direction.

```
Direction A (Directeur X)
├─ ✅ Agents de Direction A
├─ ✅ Stats de Direction A
└─ ✅ Justificatifs de Direction A

Direction B (Directeur Y)
├─ ❌ ACCÈS INTERDIT pour Directeur X
└─ ❌ Invisible dans l'interface
```

### 1.5 Technologies

- **Frontend** : React 19, React Router 7, Tailwind CSS
- **State** : React hooks (useState, useEffect, useMemo)
- **Composants** : Layout, DataTable, StatCard, PeriodSelector
- **API** : directeurApi (8 méthodes)

---

## 2. ARCHITECTURE DU MODULE

### 2.1 Structure des fichiers

```
src/
├── pages/directeur/
│   ├── DirecteurDashboard.jsx       # Tableau de bord direction
│   ├── DirecteurAgents.jsx          # Liste agents
│   ├── DirecteurAgentDetail.jsx     # Détail agent
│   ├── DirecteurAbsents.jsx         # Liste absences
│   ├── DirecteurRetards.jsx         # Liste retards
│   ├── DirecteurMissions.jsx        # Agents en mission
│   └── DirecteurJustificatifs.jsx   # Justificatifs ⭐
├── services/
│   └── api.js                       # directeurApi (8 méthodes)
└── utils/
    └── constants.js                 # Routes, permissions
```

### 2.2 Routes

```javascript
const DIRECTEUR_ROUTES = {
  DIRECTEUR_DASHBOARD: '/directeur',
  DIRECTEUR_AGENTS: '/directeur/agents',
  DIRECTEUR_AGENT_DETAIL: '/directeur/agent/:matricule',
  DIRECTEUR_ABSENTS: '/directeur/absents',
  DIRECTEUR_RETARDS: '/directeur/retards',
  DIRECTEUR_MISSIONS: '/directeur/missions',
  DIRECTEUR_JUSTIFICATIFS: '/directeur/justificatifs'
};
```

### 2.3 Menu Directeur (Sidebar)

```javascript
MENU_CONFIG.directeur = [
  { id: 'dashboard', label: 'Ma direction', path: '/directeur', icon: 'LayoutDashboard' },
  { id: 'agents', label: 'Agents', path: '/directeur/agents', icon: 'Users' },
  { id: 'absents', label: 'Absences', path: '/directeur/absents', icon: 'UserX' },
  { id: 'pointages', label: 'Pointages', path: '/directeur/pointages', icon: 'Clock' },
  { id: 'justificatifs', label: 'Justificatifs', path: '/directeur/justificatifs', icon: 'FileText' }
];
```

**Note** : Les pages Retards et Missions sont accessibles via les boutons du dashboard ou par navigation directe, mais ne figurent pas dans le menu sidebar.

### 2.4 Filtrage automatique par direction

**Mécanisme** : Le filtrage est appliqué automatiquement au niveau backend selon le `direction_id` de l'utilisateur connecté (stocké dans le JWT).

```
Frontend (Directeur)
    ↓
GET /api/directeur/agents?date=2026-01-30
    ↓
Backend décode JWT → user.direction_id = "uuid-direction-a"
    ↓
SELECT * FROM agents WHERE direction_id = 'uuid-direction-a' AND date = '2026-01-30'
    ↓
Retour UNIQUEMENT agents de Direction A
```

**⚠️ Important** : Aucun paramètre `direction_id` n'est envoyé depuis le frontend. Le backend l'applique automatiquement.

---

## 3. DASHBOARD DIRECTEUR

**Route** : `/directeur`
**Fichier** : `src/pages/directeur/DirecteurDashboard.jsx`

### 3.1 Objectif

Page d'accueil affichant une **vue d'ensemble des statistiques de la direction** pour une période donnée.

### 3.2 Affichage de la direction

```javascript
<div className="mb-6">
  <h1 className="text-2xl font-bold">Ma Direction</h1>
  {user?.direction && (
    <p className="text-gray-500 mt-1">
      {user.direction.nom} ({user.direction.code})
    </p>
  )}
</div>
```

### 3.3 Sélecteur de période

```javascript
<select value={periode} onChange={(e) => setPeriode(e.target.value)}>
  <option value="jour">Aujourd'hui</option>
  <option value="semaine">Cette semaine</option>
  <option value="mois">Ce mois</option>
  <option value="annee">Cette année</option>
</select>
```

**Paramètres envoyés à l'API** :
```javascript
const params = {
  periode: periode,  // jour | semaine | mois | annee
  date: new Date().toISOString().split('T')[0]
};
```

### 3.4 Statistiques principales (6 cartes)

#### 3.4.1 Total Agents (Effectif)
```javascript
{
  title: "Effectif total",
  value: stats.total_agents || 0,
  icon: "Users",
  color: "#49655a"
}
```

#### 3.4.2 Présents
```javascript
{
  title: "Présents",
  value: stats.presents || 0,
  icon: "UserCheck",
  color: "#10B981"
}
```

#### 3.4.3 Absents
```javascript
{
  title: "Absents",
  value: stats.absents || 0,
  icon: "UserX",
  color: "#EF4444"
}
```

#### 3.4.4 Retards
```javascript
{
  title: "Retards",
  value: stats.retards || 0,
  icon: "Clock",
  color: "#F97316"
}
```

#### 3.4.5 Moyenne Heures
```javascript
{
  title: "Moyenne heures",
  value: formatHeures(stats.moyenne_heures || 0),
  icon: "TrendingUp",
  color: "#2196F3"
}
```

#### 3.4.6 Total Heures
```javascript
{
  title: "Total heures",
  value: formatHeures(stats.total_heures || 0),
  icon: "Timer",
  color: "#9C27B0"
}
```

### 3.5 Actions rapides (4 boutons)

```javascript
const quickActions = [
  {
    label: "Voir les agents",
    path: "/directeur/agents",
    icon: "Users",
    color: "#49655a"
  },
  {
    label: "Absences",
    path: "/directeur/absents",
    icon: "UserX",
    color: "#EF4444"
  },
  {
    label: "Retards",
    path: "/directeur/retards",
    icon: "Clock",
    color: "#F97316"
  },
  {
    label: "Justificatifs",
    path: "/directeur/justificatifs",
    icon: "FileCheck",
    color: "#2196F3"
  }
];
```

### 3.6 Liste des agents (10 premiers)

**Tableau simplifié** (5 colonnes) :

| Colonne | Affichage |
|---------|-----------|
| Nom | nom_complet |
| Matricule | Badge monospace |
| Arrivée | HH:MM vert |
| Départ | HH:MM rouge |
| Statut | Badge coloré |

**Statuts** :
- `present` → Vert
- `absent` → Rouge
- `retard` → Orange
- `mission` → Bleu
- `en_cours` → Jaune

**Lien** : Clic ligne → `/directeur/agent/:matricule`

### 3.7 API utilisée

```javascript
useEffect(() => {
  const loadData = async () => {
    const [stats, agents] = await Promise.all([
      directeurApi.getStats({ periode, date }),
      directeurApi.getAgents(date)
    ]);

    setStats(stats);
    setAgents(agents.slice(0, 10)); // 10 premiers
  };

  loadData();
}, [periode, date]);
```

---

## 4. GESTION DES AGENTS

### 4.1 Liste des agents

**Route** : `/directeur/agents`
**Fichier** : `src/pages/directeur/DirecteurAgents.jsx`

#### 4.1.1 Objectif

Afficher la **liste complète des agents de la direction** pour une date donnée.

#### 4.1.2 Filtre par date

```javascript
<input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
  max={new Date().toISOString().split('T')[0]}
/>
```

#### 4.1.3 DataTable (6 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace gris | ✅ |
| Arrivée | `arrivee` | HH:MM vert si présent | ✅ |
| Départ | `depart` | HH:MM rouge si enregistré | ✅ |
| Statut | `statut` | Badge coloré | ✅ |
| Actions | - | Bouton "Voir détail" | ❌ |

#### 4.1.4 Recherche

**Champs recherchés** : `nom_complet`, `matricule`

```javascript
const searchFields = ['nom_complet', 'matricule'];
```

#### 4.1.5 Pagination

**Par défaut** : 15 agents par page

#### 4.1.6 Actions

**Bouton "Voir détail"** → Navigation vers `/directeur/agent/:matricule`

#### 4.1.7 API utilisée

```javascript
const agents = await directeurApi.getAgents(selectedDate);
```

**Endpoint** : `GET /api/directeur/agents?date=YYYY-MM-DD`

---

### 4.2 Détail d'un agent

**Route** : `/directeur/agent/:matricule`
**Fichier** : `src/pages/directeur/DirecteurAgentDetail.jsx`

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
</Card>
```

**⚠️ Note** : Plus simple que RH (pas de site, direction, etc.)

#### 4.2.4 Historique des pointages

**Tableau 4 colonnes** :

| Colonne | Champ | Affichage | Couleur |
|---------|-------|-----------|---------|
| Date | `date` | DD/MM/YYYY | - |
| Arrivée | `arrivee` | HH:MM | Vert |
| Départ | `depart` | HH:MM | Rouge |
| Total | `total_heures` | Xh Ymin | Violet |

**⚠️ Note** : Pas de colonnes Pause/Retour (contrairement au RH)

**Tri** : Décroissant par date (plus récent en haut)

#### 4.2.5 API utilisée

```javascript
const agentData = await directeurApi.getAgent(matricule);
```

**Endpoint** : `GET /api/directeur/agent/:matricule`

**Structure réponse** :
```json
{
  "success": true,
  "data": {
    "agent": {
      "nom_complet": "DOE John",
      "matricule": "A12345"
    },
    "pointages": [
      {
        "date": "2026-01-30",
        "arrivee": "08:05",
        "depart": "17:15",
        "total_heures": 540
      }
    ]
  }
}
```

---

## 5. SUIVI DES ABSENCES

**Route** : `/directeur/absents`
**Fichier** : `src/pages/directeur/DirecteurAbsents.jsx`

### 5.1 Objectif

Afficher la **liste des agents absents de la direction** pour une date donnée.

### 5.2 Filtre par date

```javascript
<input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

### 5.3 DataTable (4 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace | ✅ |
| Statut | `statut` | Badge coloré | ✅ |
| Actions | - | Bouton "Voir détail" | ❌ |

### 5.4 Statuts d'absence

```javascript
const STATUT_ABSENT = {
  'JUSTIFIE': {
    label: 'Justifié',
    className: 'bg-green-500 text-white'
  },
  'EN MISSION': {
    label: 'En Mission',
    className: 'bg-blue-500 text-white'
  },
  // Autres statuts (non justifié par défaut)
  default: {
    label: 'Non Justifié',
    className: 'bg-red-600 text-white'
  }
};
```

### 5.5 Recherche

**Champs** : `nom_complet`, `matricule`, `statut`

### 5.6 API utilisée

```javascript
const absents = await directeurApi.getAbsents(selectedDate);
```

**Endpoint** : `GET /api/directeur/absents?date=YYYY-MM-DD`

**Structure réponse** :
```json
{
  "success": true,
  "data": [
    {
      "nom_complet": "DOE John",
      "matricule": "A12345",
      "statut": "JUSTIFIE"
    }
  ]
}
```

---

## 6. GESTION DES RETARDS

**Route** : `/directeur/retards`
**Fichier** : `src/pages/directeur/DirecteurRetards.jsx`

### 6.1 Objectif

Afficher la **liste des agents en retard de la direction** pour une date donnée.

### 6.2 Filtre par date

```javascript
<input type="date" value={selectedDate} onChange={handleDateChange} />
```

### 6.3 DataTable (5 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace | ✅ |
| Arrivée | `arrivee` | HH:MM orange | ✅ |
| Durée retard | `duree_retard` | Badge "X min" orange | ✅ |
| Actions | - | Bouton "Voir détail" | ❌ |

### 6.4 Badge durée retard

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

### 6.5 Recherche

**Champs** : `nom_complet`, `matricule`

### 6.6 API utilisée

```javascript
const retards = await directeurApi.getRetards(selectedDate);
```

**Endpoint** : `GET /api/directeur/retards?date=YYYY-MM-DD`

**Structure réponse** :
```json
{
  "success": true,
  "data": [
    {
      "nom_complet": "DOE John",
      "matricule": "A12345",
      "arrivee": "08:25",
      "duree_retard": 25
    }
  ]
}
```

---

## 7. GESTION DES MISSIONS ET REPRÉSENTATIONS

**Route** : `/directeur/missions`
**Fichier** : `src/pages/directeur/DirecteurMissions.jsx`

### 7.1 Objectif

Gérer les **missions et représentations** des agents de la direction :
- **Consulter** la liste des missions/représentations en cours
- **Créer** de nouvelles déclarations (mission ou représentation)

### 7.2 Bouton Nouvelle déclaration

```javascript
<button onClick={() => setShowForm(true)}>
  + Nouvelle déclaration
</button>
```

### 7.3 Types de déclaration

**Mission** :
- Libellé de la mission (obligatoire)
- Lieu (obligatoire)
- Date début / Date fin

**Représentation** :
- Nom de l'activité (obligatoire)
- Date début / Date fin
- Heure début / Heure fin
- Document justificatif (optionnel - PDF/JPG/PNG)

### 7.4 Filtre par date

```javascript
<input type="date" value={selectedDate} onChange={handleDateChange} />
```

### 7.5 DataTable (7 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace | ✅ |
| Type | `type` | Badge (Mission=bleu, Représentation=violet) | ✅ |
| Libellé/Activité | `objet` ou `nom_activite` | Texte | ✅ |
| Lieu | `lieu` | Destination (missions uniquement) | ✅ |
| Période | `date_debut` + `date_fin` | DD/MM - DD/MM | ✅ |
| Actions | - | Bouton "Voir agent" | ❌ |

### 7.6 Recherche

**Champs** : `nom_complet`, `matricule`, `objet`, `lieu`, `nom_activite`

### 7.7 APIs utilisées

**Lecture** :
```javascript
const missions = await directeurApi.getMissions(selectedDate);
```
**Endpoint** : `GET /api/directeur/missions?date=YYYY-MM-DD`

**Création** :
```javascript
await directeurApi.createMission(formData);
```
**Endpoint** : `POST /api/directeur/missions`

**Structure réponse (lecture)** :
```json
{
  "success": true,
  "data": [
    {
      "nom_complet": "DOE John",
      "matricule": "A12345",
      "type": "mission",
      "objet": "Formation SSI Abidjan",
      "lieu": "Abidjan, Plateau",
      "date_debut": "2026-01-28",
      "date_fin": "2026-01-31"
    },
    {
      "nom_complet": "SMITH Jane",
      "matricule": "B67890",
      "type": "representation",
      "nom_activite": "Réunion interministérielle",
      "date_debut": "2026-01-30",
      "date_fin": "2026-01-30"
    }
  ]
}
```

---

## 8. GESTION DES JUSTIFICATIFS

**Route** : `/directeur/justificatifs`
**Fichier** : `src/pages/directeur/DirecteurJustificatifs.jsx`

### 8.1 Objectif

**Fonctionnalité la plus importante du module Directeur** : Soumettre et suivre les justificatifs d'absence des agents de sa direction.

### 8.2 Rôle du Directeur dans le workflow

```
SECRÉTAIRE/ASSISTANTE                    DIRECTEUR
        ↓                                     ↓
Soumet justificatif                   Soumet justificatif
        ↓                                     ↓
Statut: en_attente                    Statut: valide (AUTO)
        ↓
Directeur valide/rejette
        ↓
Statut: valide / rejete
```

**⚠️ IMPORTANT** :
- ✅ Le Directeur **PEUT** soumettre des justificatifs (validés automatiquement)
- ✅ Le Directeur **PEUT** valider les justificatifs soumis par la secrétaire/assistante
- ✅ Le Directeur **PEUT** rejeter les justificatifs soumis par la secrétaire/assistante
- ✅ Le Directeur **PEUT** voir les justificatifs de sa direction

### 8.3 Système de filtrage par statut (3 onglets)

```javascript
const STATUTS = [
  { id: 'en_attente', label: 'En attente', color: 'yellow', icon: 'Clock' },
  { id: 'valide', label: 'Validé', color: 'green', icon: 'Check' },
  { id: 'rejete', label: 'Rejeté', color: 'red', icon: 'X' }
];
```

**Affichage** :
```javascript
<div className="flex gap-2 mb-4">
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

### 8.4 DataTable Justificatifs (6-7 colonnes)

| Colonne | Champ | Affichage |
|---------|-------|-----------|
| Agent | `agent_nom` + `agent_matricule` | Nom (gras) + matricule (gris) |
| Motif | `motif_libelle` | Libellé du motif |
| Période | `date_debut` + `date_fin` | "DD/MM → DD/MM" |
| Soumis par | `soumis_par_nom` | Nom du soumetteur |
| Statut | `statut` | Badge coloré |
| Date soumission | `created_at` | DD/MM/YYYY |
| Actions | - | Boutons Valider/Rejeter (onglet "en_attente" uniquement) |

**⚠️ Note** : La colonne "Actions" apparaît uniquement sur l'onglet "En attente" pour permettre au directeur de valider ou rejeter les justificatifs soumis par la secrétaire/assistante.

### 8.5 Bouton Soumettre un justificatif

**Emplacement** : En haut à droite de la page

```javascript
<button
  onClick={() => setShowModal(true)}
  className="btn-primary"
>
  + Soumettre un justificatif
</button>
```

### 8.6 Modal de soumission

**Formulaire** :

```javascript
<form onSubmit={handleSubmit} encType="multipart/form-data">
  {/* Sélection agent */}
  <div>
    <label>Agent *</label>
    <select
      value={formData.agent_id}
      onChange={(e) => setFormData({...formData, agent_id: e.target.value})}
      required
    >
      <option value="">Sélectionner un agent</option>
      {agentsDirection.map(agent => (
        <option key={agent.id} value={agent.id}>
          {agent.nom_complet} ({agent.matricule})
        </option>
      ))}
    </select>
  </div>

  {/* Sélection motif */}
  <div>
    <label>Motif *</label>
    <select
      value={formData.motif_id}
      onChange={(e) => setFormData({...formData, motif_id: e.target.value})}
      required
    >
      <option value="">Sélectionner un motif</option>
      {motifs.map(motif => (
        <option key={motif.id} value={motif.id}>
          {motif.libelle}
        </option>
      ))}
    </select>
  </div>

  {/* Date début */}
  <div>
    <label>Date début *</label>
    <input
      type="date"
      value={formData.date_debut}
      onChange={(e) => setFormData({...formData, date_debut: e.target.value})}
      required
    />
  </div>

  {/* Date fin */}
  <div>
    <label>Date fin *</label>
    <input
      type="date"
      value={formData.date_fin}
      onChange={(e) => setFormData({...formData, date_fin: e.target.value})}
      min={formData.date_debut}
      required
    />
  </div>

  {/* Commentaire */}
  <div>
    <label>Commentaire</label>
    <textarea
      value={formData.commentaire}
      onChange={(e) => setFormData({...formData, commentaire: e.target.value})}
      placeholder="Commentaire optionnel..."
      rows={3}
    />
  </div>

  {/* Pièce jointe */}
  <div>
    <label>Pièce jointe (optionnel)</label>
    <input
      type="file"
      accept=".pdf,.jpg,.jpeg,.png"
      onChange={(e) => setFormData({...formData, fichier: e.target.files[0]})}
    />
    <p className="text-xs text-gray-500 mt-1">
      Formats acceptés : PDF, JPG, PNG (max 5 Mo)
    </p>
  </div>

  <div className="flex justify-end gap-3 pt-4">
    <button type="button" onClick={() => setShowModal(false)}>
      Annuler
    </button>
    <button type="submit" className="btn-primary">
      Soumettre
    </button>
  </div>
</form>
```

### 8.7 Soumission du justificatif

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();

  // Validation
  if (!formData.agent_id || !formData.motif_id) {
    alert('Veuillez remplir tous les champs obligatoires');
    return;
  }

  if (new Date(formData.date_fin) < new Date(formData.date_debut)) {
    alert('La date de fin doit être après la date de début');
    return;
  }

  // Création FormData
  const data = new FormData();
  data.append('agent_id', formData.agent_id);
  data.append('motif_id', formData.motif_id);
  data.append('date_debut', formData.date_debut);
  data.append('date_fin', formData.date_fin);
  data.append('commentaire', formData.commentaire || '');

  if (formData.fichier) {
    data.append('fichier', formData.fichier);
  }

  try {
    await directeurApi.createJustificatif(data);

    toast.success('Justificatif soumis avec succès');
    setShowModal(false);
    loadJustificatifs();
  } catch (error) {
    toast.error('Erreur lors de la soumission');
  }
};
```

### 8.8 Validation des fichiers

**Restrictions** :
- **Formats acceptés** : PDF, JPG, JPEG, PNG
- **Taille maximum** : 5 Mo
- **Upload** : Via FormData multipart/form-data

**Validation côté frontend** :
```javascript
const handleFileChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  // Vérifier format
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  if (!allowedTypes.includes(file.type)) {
    alert('Format non autorisé. Utilisez PDF, JPG ou PNG.');
    e.target.value = '';
    return;
  }

  // Vérifier taille (5 Mo = 5 * 1024 * 1024 bytes)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    alert('Fichier trop volumineux. Maximum 5 Mo.');
    e.target.value = '';
    return;
  }

  setFormData({...formData, fichier: file});
};
```

### 8.9 Recherche et filtres

**Recherche** : `agent_nom`, `agent_matricule`, `motif_libelle`

**Filtres** : Par statut (3 onglets)

### 8.10 APIs utilisées

```javascript
// Chargement initial
useEffect(() => {
  const loadData = async () => {
    const [justifs, agents, motifs] = await Promise.all([
      directeurApi.getJustificatifs({ statut: activeTab }),
      directeurApi.getAgents(new Date()),  // Agents de sa direction
      directeurApi.getMotifs()              // Liste des motifs disponibles
    ]);

    setJustificatifs(justifs);
    setAgentsDirection(agents);
    setMotifs(motifs);
  };

  loadData();
}, [activeTab]);
```

---

## 9. APIS ET ENDPOINTS

### 9.1 directeurApi (11 méthodes)

**Localisation** : `src/services/api.js`

#### 9.1.1 Statistiques
```javascript
directeurApi.getStats(params)
// GET /api/directeur/stats?periode=jour&date=YYYY-MM-DD
// Params: { periode, date, semaine, mois, année, date_debut, date_fin }
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "stats": {
      "total_agents": 25,
      "presents": 23,
      "absents": 2,
      "retards": 1,
      "moyenne_heures": 450,
      "total_heures": 10800
    }
  }
}
```

#### 9.1.2 Agents
```javascript
directeurApi.getAgents(date)
// GET /api/directeur/agents?date=YYYY-MM-DD
```

**Réponse** :
```json
{
  "success": true,
  "data": [
    {
      "matricule": "A12345",
      "nom_complet": "DOE John",
      "arrivee": "08:05",
      "depart": "17:15",
      "statut": "present",
      "total_heures": 540
    }
  ]
}
```

#### 9.1.3 Détail Agent
```javascript
directeurApi.getAgent(matricule)
// GET /api/directeur/agent/:matricule
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "agent": {
      "nom_complet": "DOE John",
      "matricule": "A12345"
    },
    "pointages": [
      {
        "date": "2026-01-30",
        "arrivee": "08:05",
        "depart": "17:15",
        "total_heures": 540
      }
    ]
  }
}
```

#### 9.1.4 Retards
```javascript
directeurApi.getRetards(date)
// GET /api/directeur/retards?date=YYYY-MM-DD
```

#### 9.1.5 Absents
```javascript
directeurApi.getAbsents(date)
// GET /api/directeur/absents?date=YYYY-MM-DD
```

#### 9.1.6 Missions
```javascript
directeurApi.getMissions(date)
// GET /api/directeur/missions?date=YYYY-MM-DD
```

#### 9.1.7 Justificatifs (Lecture)
```javascript
directeurApi.getJustificatifs(params)
// GET /api/directeur/justificatifs?statut=en_attente
// Params: { statut: 'en_attente' | 'valide' | 'rejete' }
```

#### 9.1.8 Justificatifs (Création)
```javascript
directeurApi.createJustificatif(formData)
// POST /api/directeur/justificatifs
// Content-Type: multipart/form-data
```

**Body (FormData)** :
```
agent_id: "uuid"
motif_id: "uuid"
date_debut: "2026-01-30"
date_fin: "2026-01-31"
commentaire: "Congé personnel"
fichier: <File object>
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "agent_id": "uuid",
    "motif_id": "uuid",
    "statut": "valide",
    "created_at": "2026-01-30T10:30:00Z",
    "fichier_url": "https://api-pointage.stats.ci/uploads/justificatifs/xxxxx.pdf"
  }
}
```

**⚠️ Note** : Les justificatifs soumis par le directeur sont automatiquement validés (`statut: "valide"`).

#### 9.1.9 Justificatifs (Validation)
```javascript
directeurApi.validerJustificatif(id)
// PUT /api/directeur/justificatifs/:id/valider
```

**Usage** : Valider un justificatif soumis par la secrétaire/assistante.

#### 9.1.10 Justificatifs (Rejet)
```javascript
directeurApi.rejeterJustificatif(id)
// PUT /api/directeur/justificatifs/:id/rejeter
```

**Usage** : Rejeter un justificatif soumis par la secrétaire/assistante.

#### 9.1.11 Motifs
```javascript
directeurApi.getMotifs()
// GET /api/directeur/motifs
```

**Réponse** :
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "libelle": "Congé annuel",
      "actif": true
    }
  ]
}
```

#### 9.1.12 Missions (Création)
```javascript
directeurApi.createMission(formData)
// POST /api/directeur/missions
// Content-Type: multipart/form-data
```

**Body (FormData) - Mission** :
```
type: "mission"
agent_id: "uuid"
libelle: "Formation SSI"
lieu: "Abidjan"
date_debut: "2026-01-30"
date_fin: "2026-01-31"
```

**Body (FormData) - Représentation** :
```
type: "representation"
agent_id: "uuid"
nom_activite: "Réunion interministérielle"
date_debut: "2026-01-30"
date_fin: "2026-01-30"
heure_debut: "08:00"
heure_fin: "17:00"
fichier: <File object> (optionnel)
```

---

## 10. PÉRIMÈTRE ET RESTRICTIONS

### 10.1 Restriction par direction

**Principe** : Le Directeur ne voit QUE les données de sa direction.

**Application** :
1. **Frontend** : Pas d'option pour sélectionner une autre direction
2. **Backend** : Filtrage automatique par `user.direction_id` (depuis JWT)
3. **Données** : Impossibilité physique de voir d'autres directions

**Exemple** :
```
Directeur A (Direction: DRH)
├─ Peut voir → Agents DRH
├─ Peut voir → Stats DRH
└─ Ne peut PAS voir → Agents FIN, Agents DAF, etc.

Backend vérifie:
SELECT * FROM agents
WHERE direction_id = user.direction_id
  AND date = '2026-01-30'
```

### 10.2 Permissions du Directeur

**Définies dans `constants.js`** :

```javascript
export const PERMISSIONS = {
  VIEW_OWN_DIRECTION_ONLY: [ROLES.DIRECTEUR, ROLES.SECRETAIRE],
  VIEW_DIRECTION_STATS: [ROLES.DG, ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.ADMIN],
  VIEW_AGENT_DETAIL: [ROLES.RH, ROLES.DIRECTEUR, ROLES.ADMIN],
  SUBMIT_JUSTIFICATIFS: [ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.RH],
  VALIDATE_JUSTIFICATIFS: [ROLES.RH], // ⚠️ DIRECTEUR EXCLU
  VIEW_JUSTIFICATIFS: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE]
};
```

### 10.3 Fonctionnalités absentes

**Comparé au RH, le Directeur N'A PAS** :
- ❌ Statistiques globales (toutes directions)
- ❌ Filtre par direction (implicite : la sienne)
- ❌ Filtre par site
- ❌ Vue "En cours" (temps réel)
- ❌ Exports avancés
- ❌ Rapports PDF
- ❌ Gestion des agents (modification, suppression)
- ❌ Vue des points détaillés (pause/retour)
- ❌ Top 5 directions
- ❌ Graphiques par direction

**Note** : Le directeur PEUT valider/rejeter les justificatifs soumis par la secrétaire/assistante de sa direction.

### 10.4 Actions autorisées

**Le Directeur PEUT** :
- ✅ Voir ses agents
- ✅ Voir les statistiques de sa direction
- ✅ Voir les absents de sa direction
- ✅ Voir les retards de sa direction
- ✅ Voir les missions de sa direction
- ✅ Créer des missions et représentations pour ses agents
- ✅ Soumettre des justificatifs pour ses agents (validés automatiquement)
- ✅ Valider les justificatifs soumis par la secrétaire/assistante
- ✅ Rejeter les justificatifs soumis par la secrétaire/assistante
- ✅ Voir les justificatifs de sa direction
- ✅ Joindre des pièces aux justificatifs
- ✅ Consulter l'historique de pointage de ses agents

---

## 11. COMPARAISON AVEC LE MODULE RH

### 11.1 Tableau comparatif complet

| Aspect | Directeur | RH |
|--------|-----------|-----|
| **Périmètre** | SA DIRECTION | TOUTE L'ORGANISATION |
| **Nombre de pages** | 7 | 8 |
| **Dashboard** | Stats direction | Stats globales + par direction |
| **Graphiques** | ❌ Aucun | ✅ Donut + Barres + Top 5 |
| **Auto-refresh** | ❌ | ✅ 30 secondes |
| **Liste agents** | Sa direction | Tous |
| **Filtre site** | ❌ | ✅ |
| **Détail agent** | Simplifié (4 cols) | Complet (6 cols) |
| **Pause/Retour** | ❌ | ✅ |
| **Justificatifs - Soumettre** | ✅ (auto-validé) | ✅ |
| **Justificatifs - Valider** | ✅ (secrétaire/assistante) | ✅ (toutes directions) |
| **Justificatifs - Rejeter** | ✅ (secrétaire/assistante) | ✅ (toutes directions) |
| **Upload fichiers** | ✅ | ✅ (consultation) |
| **Page En cours** | ❌ | ✅ |
| **Rapports** | ❌ | ✅ |
| **Exports** | ❌ | ✅ |
| **Statistiques** | 6 cartes | 5 cartes + graphs |
| **APIs** | 8 méthodes | 23+ méthodes |

### 11.2 Dashboard - Différences

**Directeur Dashboard** :
- 6 cartes simples (effectif, présents, absents, retards, moyenne heures, total heures)
- 4 boutons actions rapides
- Liste des 10 premiers agents
- Pas de graphiques
- Pas d'auto-refresh

**RH Dashboard** :
- 5 cartes avec détails (taux, pourcentages, sous-titres)
- 4 boutons avec compteurs + highlight justificatifs
- Graphique donut (taux présence)
- Répartition par direction (barres de progression)
- Top 5 directions (classement)
- Tableau temps réel des présents
- Auto-refresh 30 secondes

### 11.3 Justificatifs - Différences

**Directeur** :
- ✅ Formulaire de soumission (modal complet)
- ✅ Sélection agent (liste de sa direction)
- ✅ Upload pièce jointe
- ✅ Filtrage par statut (dropdown)
- ✅ Boutons Valider/Rejeter (onglet "En attente")
- ✅ Colonne "Actions" avec boutons
- ✅ Justificatifs soumis par le directeur = validés automatiquement
- ✅ Valide/rejette les justificatifs de la secrétaire/assistante

**RH** :
- ❌ Pas de formulaire visible (peut soumettre via API)
- ✅ Onglets par statut (3)
- ✅ Boutons Valider/Rejeter (onglet "En attente")
- ✅ Colonne "Actions" avec boutons
- ✅ Prompt motif de rejet
- ✅ Confirmation validation
- ✅ Valide/rejette tous les justificatifs (toutes directions)

### 11.4 Détail Agent - Différences

**Directeur** :
| Date | Arrivée | Départ | Total |
|------|---------|--------|-------|
| 4 colonnes |

**RH** :
| Date | Arrivée | Pause | Retour | Départ | Total | Retard |
|------|---------|-------|--------|--------|-------|--------|
| 7 colonnes |

---

## 12. SÉCURITÉ

### 12.1 Contrôle d'accès

**Protection route frontend** :
```javascript
<ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
  <DirecteurDashboard />
</ProtectedRoute>
```

**Vérification backend** :
```javascript
// Middleware
function requireDirecteur(req, res, next) {
  if (req.user.role !== 'directeur') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux directeurs'
    });
  }
  next();
}
```

### 12.2 Filtrage automatique par direction

**Backend** : Extraction du `direction_id` depuis le JWT

```javascript
// Exemple pseudo-code backend
function getDirecteurAgents(req, res) {
  const user = decodeJWT(req.headers.authorization);
  const direction_id = user.direction_id;

  // Filtre automatique
  const agents = db.query(`
    SELECT * FROM agents
    WHERE direction_id = $1 AND date = $2
  `, [direction_id, req.query.date]);

  return res.json({ success: true, data: agents });
}
```

**⚠️ CRITIQUE** : Le Directeur ne peut **JAMAIS** voir ou modifier les données d'une autre direction, même en modifiant les requêtes.

### 12.3 Upload de fichiers sécurisé

**Restrictions** :
- Formats : PDF, JPG, JPEG, PNG uniquement
- Taille : 5 Mo maximum
- Validation MIME type côté backend
- Stockage : Dossier sécurisé avec noms aléatoires
- Accès : URL avec token JWT pour téléchargement

**Validation backend** :
```javascript
// Pseudo-code
const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
const maxSize = 5 * 1024 * 1024; // 5 Mo

if (!allowedMimeTypes.includes(file.mimetype)) {
  return res.status(400).json({ error: 'Format non autorisé' });
}

if (file.size > maxSize) {
  return res.status(400).json({ error: 'Fichier trop volumineux' });
}
```

### 12.4 Audit trail

**Actions loggées** :
- ✅ Soumission de justificatif (directeur_id, agent_id, motif)
- ✅ Consultation liste agents (directeur_id, date)
- ✅ Consultation détail agent (directeur_id, agent_matricule)

**Structure log** :
```javascript
{
  timestamp: "2026-01-30T10:30:00Z",
  userId: "directeur-uuid",
  userRole: "directeur",
  action: "SUBMIT_JUSTIFICATIF",
  resource: "justificatif",
  details: {
    agent_id: "agent-uuid",
    motif_id: "motif-uuid",
    direction_id: "direction-uuid"
  }
}
```

---

## 13. TESTS ET VALIDATION

### 13.1 Tests fonctionnels

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| DIR01 | Accès dashboard directeur avec rôle Directeur | Affichage stats de sa direction |
| DIR02 | Accès dashboard directeur avec rôle RH | Erreur 403 / Redirect |
| DIR03 | Dashboard affiche nom/code direction | Direction affichée correctement |
| DIR04 | Sélection période (semaine) | Stats mises à jour |
| DIR05 | Liste agents affiche uniquement sa direction | Agents de sa direction visible |
| DIR06 | Recherche agent par nom | Résultats filtrés |
| DIR07 | Clic agent → Détail | Navigation vers détail agent |
| DIR08 | Détail agent affiche historique | Pointages affichés (4 colonnes) |
| DIR09 | Liste absents pour date sélectionnée | Absents de sa direction |
| DIR10 | Liste retards avec durée | Retards affichés avec badge orange |
| DIR11 | Liste missions avec dates | Missions de sa direction |
| DIR12 | Onglet "En attente" justificatifs | Liste justificatifs en attente |
| DIR13 | Onglet "Validé" justificatifs | Liste justificatifs validés |
| DIR14 | Clic "Soumettre justificatif" | Modal ouvert |
| DIR15 | Soumission justificatif complet | Justificatif créé, statut en_attente |
| DIR16 | Soumission sans agent | Erreur validation |
| DIR17 | Soumission avec fichier PDF | Upload réussi |
| DIR18 | Soumission avec fichier > 5 Mo | Erreur taille |
| DIR19 | Soumission avec fichier .exe | Erreur format |
| DIR20 | Sélection agent affiche uniquement sa direction | Liste agents de sa direction |

### 13.2 Tests de sécurité

| Test | Description | Résultat attendu |
|------|-------------|------------------|
| SEC01 | Accès directeur sans token | 401 Unauthorized |
| SEC02 | Accès directeur avec rôle Secrétaire | 403 Forbidden |
| SEC03 | Tentative accès `/rh/agents` | 403 Forbidden |
| SEC04 | API retourne agents d'autre direction | Filtre backend empêche |
| SEC05 | Upload fichier .exe | Rejet format |
| SEC06 | Upload fichier > 5 Mo | Rejet taille |
| SEC07 | Modification direction_id dans requête | Backend ignore, utilise JWT |

### 13.3 Tests d'intégration

**Backend ↔ Frontend** :

| API | Test | Validation |
|-----|------|-----------|
| `GET /api/directeur/stats` | Appel avec période | Stats retournées |
| `GET /api/directeur/agents` | Appel avec date | Agents filtrés par direction |
| `POST /api/directeur/justificatifs` | Upload FormData | Fichier uploadé + justificatif créé |
| `GET /api/directeur/justificatifs` | Filtre par statut | Justificatifs filtrés |

**Cas limites** :

| Cas | Comportement attendu |
|-----|---------------------|
| Aucun agent dans direction | Message vide affiché |
| Direction sans absents | Message "Aucun absent" |
| Justificatif sans fichier | Création réussie (fichier optionnel) |
| Date future sélectionnée | Bloqué (max=today) |

---

## RÉSUMÉ CONFIGURATION MODULE DIRECTEUR

```
┌────────────────────────────────────────────────────────┐
│  MODULE DIRECTEUR - CONFIGURATION FINALE               │
├────────────────────────────────────────────────────────┤
│  Nombre de pages:              7                       │
│  Rôle autorisé:                Directeur uniquement    │
│  Périmètre:                    SA DIRECTION SEULEMENT  │
│  Endpoints API:                11 méthodes             │
│  Justificatifs:                                        │
│    - Soumission:               ✅ (auto-validé)        │
│    - Validation/Rejet:         ✅ (secrétaire/assist.) │
│  Missions:                     ✅ Création + Lecture   │
│  Upload fichiers:              ✅ PDF/JPG/PNG (5 Mo)   │
│  Filtrage:                     Automatique (backend)   │
│  Statistiques:                 4 actions rapides       │
│  Auto-refresh:                 ❌ Non                  │
│  Graphiques:                   ✅ Donut + Top 10       │
│  Détail agent:                 Simplifié (4 colonnes)  │
├────────────────────────────────────────────────────────┤
│  Différences avec RH:                                  │
│  - Périmètre limité (1 direction vs toutes)           │
│  - Valide justificatifs secrétaire/assistante seul.   │
│  - Dashboard simplifié                                 │
│  - Pas de page "En cours"                              │
│  - Pas d'exports/rapports                              │
│  - Historique pointage simplifié (pas pause/retour)    │
├────────────────────────────────────────────────────────┤
│  Sécurité:                                             │
│  ✅ Filtrage automatique par direction_id (JWT)        │
│  ✅ Impossibilité de voir d'autres directions          │
│  ✅ Upload fichiers sécurisé avec validation           │
│  ✅ Audit trail complet                                │
└────────────────────────────────────────────────────────┘
```

---

**Document validé le** : 08 février 2026
**Dernière mise à jour** : Correction workflow justificatifs et ajout création missions
**Contact** : Équipe DRHAJS

---

*FIN DU DOCUMENT - MODULE DIRECTEUR*
