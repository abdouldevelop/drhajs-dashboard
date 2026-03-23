# SPÉCIFICATION MODULE SECRÉTAIRE - DRHAJS Dashboard

**Version** : 1.0
**Date** : 08 février 2026
**Statut** : Validé
**Rôle concerné** : Secrétaire / Assistante

---

## 📋 TABLE DES MATIÈRES

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture du module](#2-architecture-du-module)
3. [Dashboard Secrétaire](#3-dashboard-secrétaire)
4. [Gestion des agents](#4-gestion-des-agents)
5. [Suivi des absences](#5-suivi-des-absences)
6. [Gestion des retards](#6-gestion-des-retards)
7. [Suivi des missions](#7-suivi-des-missions)
8. [Gestion des justificatifs](#8-gestion-des-justificatifs)
9. [APIs et endpoints](#9-apis-et-endpoints)
10. [Périmètre et restrictions](#10-périmètre-et-restrictions)
11. [Comparaison avec le module Directeur](#11-comparaison-avec-le-module-directeur)
12. [Sécurité](#12-sécurité)
13. [Tests et validation](#13-tests-et-validation)

---

## 1. VUE D'ENSEMBLE

### 1.1 Objectif du module

Le module Secrétaire permet aux **secrétaires et assistantes de direction** de gérer les tâches administratives liées au pointage des agents de leur direction. C'est un rôle de **saisie et consultation** avec des permissions limitées.

### 1.2 Périmètre fonctionnel

**7 pages principales** :
1. **Dashboard Secrétaire** - Vue d'ensemble de sa direction
2. **Agents** - Liste des agents de sa direction
3. **Détail Agent** - Fiche individuelle + historique mensuel
4. **Absents** - Liste des absences
5. **Retards** - Suivi des retards
6. **Missions** - Agents en déplacement (consultation uniquement)
7. **Justificatifs** - Soumission des justificatifs ⭐

### 1.3 Rôle autorisé

- ✅ **Secrétaire** uniquement - Accès limité à sa direction

### 1.4 Périmètre de visibilité

**🔒 RESTRICTION CRITIQUE** : Le Secrétaire ne peut voir et gérer QUE les données de sa direction.

```
Direction A (Secrétaire X)
├─ ✅ Agents de Direction A
├─ ✅ Stats de Direction A
└─ ✅ Justificatifs de Direction A

Direction B (Secrétaire Y)
├─ ❌ ACCÈS INTERDIT pour Secrétaire X
└─ ❌ Invisible dans l'interface
```

### 1.5 Technologies

- **Frontend** : React 19, React Router 7, Tailwind CSS
- **State** : React hooks (useState, useEffect, useMemo)
- **Composants** : Layout, DataTable, StatCard, PeriodSelector
- **API** : secretaireApi (9 méthodes)

---

## 2. ARCHITECTURE DU MODULE

### 2.1 Structure des fichiers

```
src/
├── pages/secretaire/
│   ├── SecretaireDashboard.jsx       # Tableau de bord direction
│   ├── SecretaireAgents.jsx          # Liste agents
│   ├── SecretaireAgentDetail.jsx     # Détail agent
│   ├── SecretaireAbsents.jsx         # Liste absences
│   ├── SecretaireRetards.jsx         # Liste retards
│   ├── SecretaireMissions.jsx        # Agents en mission (lecture)
│   └── SecretaireJustificatifs.jsx   # Justificatifs ⭐
├── services/
│   └── api.js                        # secretaireApi (9 méthodes)
└── utils/
    └── constants.js                  # Routes, permissions
```

### 2.2 Routes

```javascript
const SECRETAIRE_ROUTES = {
  SECRETAIRE_DASHBOARD: '/secretaire',
  SECRETAIRE_AGENTS: '/secretaire/agents',
  SECRETAIRE_AGENT_DETAIL: '/secretaire/agent/:matricule',
  SECRETAIRE_ABSENTS: '/secretaire/absents',
  SECRETAIRE_RETARDS: '/secretaire/retards',
  SECRETAIRE_MISSIONS: '/secretaire/missions',
  SECRETAIRE_JUSTIFICATIFS: '/secretaire/justificatifs'
};
```

### 2.3 Menu Secrétaire (Sidebar)

```javascript
MENU_CONFIG.secretaire = [
  { id: 'dashboard', label: 'Tableau de bord', path: '/secretaire', icon: 'LayoutDashboard' },
  { id: 'agents', label: 'Agents', path: '/secretaire/agents', icon: 'Users' },
  { id: 'absents', label: 'Absents', path: '/secretaire/absents', icon: 'UserX' },
  { id: 'retards', label: 'Retards', path: '/secretaire/retards', icon: 'AlarmClock' },
  { id: 'missions', label: 'Missions', path: '/secretaire/missions', icon: 'Briefcase' },
  { id: 'justificatifs', label: 'Justificatifs', path: '/secretaire/justificatifs', icon: 'FileCheck' }
];
```

### 2.4 Filtrage automatique par direction

**Mécanisme** : Le filtrage est appliqué automatiquement au niveau backend selon le `direction_id` de l'utilisateur connecté (stocké dans le JWT).

```
Frontend (Secrétaire)
    ↓
GET /api/secretaire/agents?date=2026-01-30
    ↓
Backend décode JWT → user.direction_id = "uuid-direction-a"
    ↓
SELECT * FROM agents WHERE direction_id = 'uuid-direction-a' AND date = '2026-01-30'
    ↓
Retour UNIQUEMENT agents de Direction A
```

**⚠️ Important** : Aucun paramètre `direction_id` n'est envoyé depuis le frontend. Le backend l'applique automatiquement.

---

## 3. DASHBOARD SECRÉTAIRE

**Route** : `/secretaire`
**Fichier** : `src/pages/secretaire/SecretaireDashboard.jsx`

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

Le secrétaire utilise le composant `PeriodSelector` permettant :
- Jour
- Semaine
- Mois
- Personnalisé (date_debut / date_fin)

### 3.4 Statistiques principales (4 cartes)

| Carte | Champ | Icône | Couleur |
|-------|-------|-------|---------|
| Effectif | `total_agents` | 👥 | #49655a |
| Présents | `presents` | ✅ | #4CAF50 |
| Absents | `absents` | ❌ | #c62828 |
| Retards | `retards` | ⏰ | #f39323 |

### 3.5 Actions rapides (4 boutons)

```javascript
const quickActions = [
  { title: 'Agents', icon: '👥', count: stats.total_agents, path: '/secretaire/agents', color: '#49655a' },
  { title: 'Absents', icon: '❌', count: stats.absents, path: '/secretaire/absents', color: '#c62828' },
  { title: 'Retards', icon: '⏰', count: stats.retards, path: '/secretaire/retards', color: '#f39323' },
  { title: 'Soumettre justificatif', icon: '📝', path: '/secretaire/justificatifs', color: '#2196F3', highlight: true }
];
```

**Note** : Le bouton "Soumettre justificatif" est mis en évidence (`highlight: true`) avec une bordure bleue.

### 3.6 Liste des agents (10 premiers)

**Tableau simplifié** (5 colonnes) :

| Colonne | Affichage |
|---------|-----------|
| Agent | nom_complet |
| Matricule | Badge monospace |
| Arrivée | HH:MM vert |
| Départ | HH:MM rouge |
| Statut | Badge coloré (TERMINE, EN COURS, N/A) |

**Lien** : Clic ligne → `/secretaire/agent/:matricule`

### 3.7 API utilisée

```javascript
useEffect(() => {
  const loadData = async () => {
    const [stats, agents] = await Promise.all([
      secretaireApi.getStats({ periode, ...dateParams }),
      secretaireApi.getAgents(dateParams.date)
    ]);

    setStats(stats.data?.stats || stats.data);
    setRecentAgents(agents.data?.slice(0, 10) || []);
  };

  loadData();
}, [periode, dateParams]);
```

---

## 4. GESTION DES AGENTS

### 4.1 Liste des agents

**Route** : `/secretaire/agents`
**Fichier** : `src/pages/secretaire/SecretaireAgents.jsx`

#### 4.1.1 Objectif

Afficher la **liste complète des agents de la direction** avec leurs statistiques.

#### 4.1.2 DataTable (4 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace gris | ✅ |
| Absences | `nb_absences` | Nombre | ✅ |
| Retards | `nb_retards` | Nombre | ✅ |

#### 4.1.3 Recherche

**Champs recherchés** : `nom_complet`, `matricule`

#### 4.1.4 Pagination

**Par défaut** : 15 agents par page

#### 4.1.5 Navigation

**Clic ligne** → `/secretaire/agent/:matricule`

#### 4.1.6 API utilisée

```javascript
const agents = await secretaireApi.getAgents();
```

**Endpoint** : `GET /api/secretaire/agents`

---

### 4.2 Détail d'un agent

**Route** : `/secretaire/agent/:matricule`
**Fichier** : `src/pages/secretaire/SecretaireAgentDetail.jsx`

#### 4.2.1 Objectif

Afficher les **informations détaillées** d'un agent et son **historique mensuel des pointages**.

#### 4.2.2 Sélecteur de mois

```javascript
<input
  type="month"
  value={selectedMonth}
  onChange={(e) => setSelectedMonth(e.target.value)}
/>
```

#### 4.2.3 Statistiques mensuelles (4 cartes)

| Carte | Champ | Description |
|-------|-------|-------------|
| Jours travaillés | `jours_travailles` | Nombre de jours présent |
| Absences | `absences` | Nombre de jours absent |
| Retards | `retards` | Nombre de retards |
| Missions | `missions` | Nombre de jours en mission |

#### 4.2.4 Historique mensuel

**Tableau 4 colonnes** :

| Colonne | Champ | Affichage |
|---------|-------|-----------|
| Date | `date` | DD/MM/YYYY |
| Arrivée | `arrivee` | HH:MM (vert) |
| Départ | `depart` | HH:MM (rouge) |
| Statut | `statut` | Badge coloré |

**Statuts** :
- `present` → Vert
- `absent` → Rouge
- `retard` → Orange
- `mission` → Bleu
- `justifie` → Violet

#### 4.2.5 API utilisée

```javascript
const agentData = await secretaireApi.getAgent(matricule);
```

**Endpoint** : `GET /api/secretaire/agent/:matricule`

---

## 5. SUIVI DES ABSENCES

**Route** : `/secretaire/absents`
**Fichier** : `src/pages/secretaire/SecretaireAbsents.jsx`

### 5.1 Objectif

Afficher la **liste des agents absents de la direction** pour une date donnée.

### 5.2 Filtre par date

```javascript
<input
  type="date"
  value={selectedDate}
  max={new Date().toISOString().split('T')[0]}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

### 5.3 DataTable

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace | ✅ |
| Statut | `statut` | Badge (Justifié/Non justifié) | ✅ |

### 5.4 Statuts d'absence

- **Justifié** → Badge vert
- **Non Justifié** → Badge rouge

### 5.5 Navigation

**Clic ligne** → `/secretaire/agent/:matricule`

### 5.6 API utilisée

```javascript
const absents = await secretaireApi.getAbsents(selectedDate);
```

**Endpoint** : `GET /api/secretaire/absents?date=YYYY-MM-DD`

---

## 6. GESTION DES RETARDS

**Route** : `/secretaire/retards`
**Fichier** : `src/pages/secretaire/SecretaireRetards.jsx`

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
| Arrivée | `arrivee` | HH:MM | ✅ |
| Durée | `duree_retard` | Badge "X min" orange | ✅ |
| Actions | - | Bouton "Voir détail" | ❌ |

### 6.4 API utilisée

```javascript
const retards = await secretaireApi.getRetards(selectedDate);
```

**Endpoint** : `GET /api/secretaire/retards?date=YYYY-MM-DD`

---

## 7. SUIVI DES MISSIONS

**Route** : `/secretaire/missions`
**Fichier** : `src/pages/secretaire/SecretaireMissions.jsx`

### 7.1 Objectif

Afficher la **liste des agents en mission** (consultation uniquement, pas de création).

### 7.2 Filtre par date

```javascript
<input type="date" value={selectedDate} onChange={handleDateChange} />
```

### 7.3 DataTable (6 colonnes)

| Colonne | Champ | Affichage | Sortable |
|---------|-------|-----------|----------|
| Agent | `nom_complet` | Nom en gras | ✅ |
| Matricule | `matricule` | Badge monospace | ✅ |
| Objet | `objet` | Raison de la mission | ✅ |
| Lieu | `lieu` | Destination | ✅ |
| Période | `date_debut` + `date_fin` | DD/MM - DD/MM | ✅ |
| Ordre mission | `ordre_mission` | Référence | ❌ |

### 7.4 Différence avec Directeur

**⚠️ Le secrétaire NE PEUT PAS créer de missions** - consultation uniquement.

### 7.5 API utilisée

```javascript
const missions = await secretaireApi.getMissions(selectedDate);
```

**Endpoint** : `GET /api/secretaire/missions?date=YYYY-MM-DD`

---

## 8. GESTION DES JUSTIFICATIFS

**Route** : `/secretaire/justificatifs`
**Fichier** : `src/pages/secretaire/SecretaireJustificatifs.jsx`

### 8.1 Objectif

**Fonctionnalité principale du module Secrétaire** : Soumettre des justificatifs d'absence pour les agents de sa direction.

### 8.2 Rôle du Secrétaire dans le workflow

```
SECRÉTAIRE                           DIRECTEUR
    ↓                                     ↓
Soumet justificatif               Valide ou Rejette
    ↓                                     ↓
Statut: en_attente                Statut: valide / rejete
    ↓                                     ↓
Peut consulter                    Peut consulter
```

**⚠️ IMPORTANT** :
- ✅ Le Secrétaire **PEUT** soumettre des justificatifs
- ✅ Le Secrétaire **PEUT** voir les justificatifs de sa direction
- ❌ Le Secrétaire **NE PEUT PAS** valider les justificatifs
- ❌ Le Secrétaire **NE PEUT PAS** rejeter les justificatifs

### 8.3 Système de filtrage par statut

```javascript
<select value={filter} onChange={(e) => setFilter(e.target.value)}>
  <option value="all">Tous les statuts</option>
  <option value="en_attente">En attente</option>
  <option value="valide">Validés</option>
  <option value="rejete">Rejetés</option>
</select>
```

### 8.4 DataTable Justificatifs (5 colonnes)

| Colonne | Champ | Affichage |
|---------|-------|-----------|
| Agent | `agent_nom` + `agent_matricule` | Nom (gras) + matricule (gris) |
| Motif | `motif_libelle` | Libellé du motif |
| Période | `date_debut` + `date_fin` | "DD/MM - DD/MM" |
| Statut | `statut` | Badge coloré |
| Date soumission | `created_at` | DD/MM/YYYY |

**⚠️ Note** : Pas de colonne "Actions" - le secrétaire ne peut pas valider/rejeter.

### 8.5 Bouton Soumettre un justificatif

```javascript
<button onClick={() => setShowForm(true)} style={{ backgroundColor: '#f39323' }}>
  + Nouveau justificatif
</button>
```

### 8.6 Modal de soumission

**Formulaire** :

```javascript
<form onSubmit={handleSubmit}>
  {/* Sélection agent */}
  <select value={formData.agent_id} required>
    <option value="">Sélectionner un agent</option>
    {agents.map(agent => (
      <option key={agent.id} value={agent.id}>
        {agent.nom} {agent.prenom} - {agent.matricule}
      </option>
    ))}
  </select>

  {/* Sélection motif */}
  <select value={formData.motif_id} required>
    <option value="">Sélectionner un motif</option>
    {motifs.map(motif => (
      <option key={motif.id} value={motif.id}>{motif.libelle}</option>
    ))}
  </select>

  {/* Date début */}
  <input type="date" value={formData.date_debut} required />

  {/* Date fin */}
  <input type="date" value={formData.date_fin} required />

  {/* Commentaire */}
  <textarea value={formData.commentaire} rows={3} />

  {/* Pièce jointe */}
  <input type="file" accept=".pdf,.jpg,.jpeg,.png" />
  <p>PDF, JPG ou PNG (max 5 Mo)</p>
</form>
```

### 8.7 Soumission du justificatif

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();

  const data = new FormData();
  data.append('agent_id', formData.agent_id);
  data.append('motif_id', formData.motif_id);
  data.append('date_debut', formData.date_debut);
  data.append('date_fin', formData.date_fin);
  data.append('commentaire', formData.commentaire);
  if (formData.fichier) {
    data.append('fichier', formData.fichier);
  }

  await secretaireApi.createJustificatif(data);
  // Le justificatif est créé avec statut "en_attente"
  // Le directeur devra le valider
};
```

### 8.8 Validation des fichiers

**Restrictions** :
- **Formats acceptés** : PDF, JPG, JPEG, PNG
- **Taille maximum** : 5 Mo
- **Upload** : Via FormData multipart/form-data

### 8.9 APIs utilisées

```javascript
useEffect(() => {
  const loadData = async () => {
    const [justifs, agents, motifs] = await Promise.all([
      secretaireApi.getJustificatifs(),
      secretaireApi.getAgents(),
      adminApi.getMotifs()  // Motifs depuis admin API
    ]);

    setJustificatifs(justifs.data || []);
    setAgents(agents.data || []);
    setMotifs(motifs.data || []);
  };

  loadData();
}, []);
```

---

## 9. APIS ET ENDPOINTS

### 9.1 secretaireApi (9 méthodes)

**Localisation** : `src/services/api.js`

#### 9.1.1 Statistiques
```javascript
secretaireApi.getStats(params)
// GET /api/secretaire/stats?periode=jour&date=YYYY-MM-DD
```

#### 9.1.2 Agents
```javascript
secretaireApi.getAgents(date)
// GET /api/secretaire/agents?date=YYYY-MM-DD
```

#### 9.1.3 Détail Agent
```javascript
secretaireApi.getAgent(matricule)
// GET /api/secretaire/agent/:matricule
```

#### 9.1.4 Retards
```javascript
secretaireApi.getRetards(date)
// GET /api/secretaire/retards?date=YYYY-MM-DD
```

#### 9.1.5 Absents
```javascript
secretaireApi.getAbsents(date)
// GET /api/secretaire/absents?date=YYYY-MM-DD
```

#### 9.1.6 Missions
```javascript
secretaireApi.getMissions(date)
// GET /api/secretaire/missions?date=YYYY-MM-DD
```

#### 9.1.7 Justificatifs (Lecture)
```javascript
secretaireApi.getJustificatifs(params)
// GET /api/secretaire/justificatifs
```

#### 9.1.8 Justificatifs (Création)
```javascript
secretaireApi.createJustificatif(formData)
// POST /api/secretaire/justificatifs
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
    "statut": "en_attente",
    "created_at": "2026-01-30T10:30:00Z"
  }
}
```

**⚠️ Note** : Les justificatifs soumis par le secrétaire sont créés avec `statut: "en_attente"` et doivent être validés par le directeur.

#### 9.1.9 Motifs
```javascript
secretaireApi.getMotifs()
// GET /api/secretaire/motifs
```

---

## 10. PÉRIMÈTRE ET RESTRICTIONS

### 10.1 Restriction par direction

**Principe** : Le Secrétaire ne voit QUE les données de sa direction.

### 10.2 Permissions du Secrétaire

**Définies dans `constants.js`** :

```javascript
export const PERMISSIONS = {
  VIEW_OWN_DIRECTION_ONLY: [ROLES.DIRECTEUR, ROLES.SECRETAIRE],
  VIEW_DIRECTION_STATS: [ROLES.DG, ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.ADMIN],
  VIEW_AGENT_NAMES: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.VIGILE, ROLES.ADMIN],
  SUBMIT_JUSTIFICATIFS: [ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.RH],
  VALIDATE_JUSTIFICATIFS: [ROLES.RH], // ⚠️ SECRETAIRE EXCLU
  VIEW_JUSTIFICATIFS: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE]
};
```

### 10.3 Fonctionnalités absentes

**Comparé au Directeur, le Secrétaire N'A PAS** :
- ❌ Validation/rejet de justificatifs
- ❌ Création de missions/représentations
- ❌ Page Pointages
- ❌ Graphiques (donut, top 10)
- ❌ Statistiques détaillées (heures, taux)

### 10.4 Actions autorisées

**Le Secrétaire PEUT** :
- ✅ Voir les agents de sa direction
- ✅ Voir les statistiques de sa direction
- ✅ Voir les absents de sa direction
- ✅ Voir les retards de sa direction
- ✅ Voir les missions de sa direction (lecture seule)
- ✅ Soumettre des justificatifs pour les agents (statut "en_attente")
- ✅ Voir les justificatifs de sa direction
- ✅ Joindre des pièces aux justificatifs
- ✅ Consulter l'historique mensuel des agents

---

## 11. COMPARAISON AVEC LE MODULE DIRECTEUR

### 11.1 Tableau comparatif

| Aspect | Secrétaire | Directeur |
|--------|------------|-----------|
| **Périmètre** | SA DIRECTION | SA DIRECTION |
| **Nombre de pages** | 7 | 7 |
| **Menu sidebar** | 6 items | 5 items |
| **Dashboard** | 4 cartes simples | 4 cartes + graphiques |
| **Graphiques** | ❌ | ✅ Donut + Top 10 |
| **Missions** | Consultation seule | Création + Consultation |
| **Justificatifs - Soumettre** | ✅ (en_attente) | ✅ (auto-validé) |
| **Justificatifs - Valider** | ❌ | ✅ |
| **Justificatifs - Rejeter** | ❌ | ✅ |
| **Sélecteur période** | PeriodSelector complet | Date simple |
| **APIs** | 9 méthodes | 11 méthodes |

### 11.2 Workflow Justificatifs - Différence clé

```
SECRÉTAIRE soumit                    DIRECTEUR soumit
       ↓                                    ↓
statut = "en_attente"              statut = "valide" (AUTO)
       ↓
DIRECTEUR valide/rejette
       ↓
statut = "valide" / "rejete"
```

### 11.3 Dashboard - Différences

**Secrétaire Dashboard** :
- 4 cartes StatCard (Effectif, Présents, Absents, Retards)
- PeriodSelector avec options (jour/semaine/mois/custom)
- Bouton "Soumettre justificatif" mis en évidence
- Liste des 10 premiers agents
- Pas de graphiques

**Directeur Dashboard** :
- 4 boutons actions rapides
- Graphique donut (taux présence)
- Top 10 agents les plus présents
- Sélecteur de date simple
- Plus de détails visuels

---

## 12. SÉCURITÉ

### 12.1 Contrôle d'accès

**Protection route frontend** :
```javascript
<ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
  <SecretaireDashboard />
</ProtectedRoute>
```

### 12.2 Filtrage automatique par direction

**Backend** : Extraction du `direction_id` depuis le JWT et filtrage automatique.

### 12.3 Upload de fichiers sécurisé

**Restrictions** :
- Formats : PDF, JPG, JPEG, PNG uniquement
- Taille : 5 Mo maximum
- Validation côté frontend et backend

---

## 13. TESTS ET VALIDATION

### 13.1 Tests fonctionnels

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| SEC01 | Accès dashboard secrétaire avec rôle Secrétaire | Affichage stats de sa direction |
| SEC02 | Accès dashboard secrétaire avec rôle Directeur | Erreur 403 / Redirect |
| SEC03 | Liste agents affiche uniquement sa direction | Agents de sa direction visible |
| SEC04 | Clic "Soumettre justificatif" | Modal ouvert |
| SEC05 | Soumission justificatif complet | Justificatif créé, statut en_attente |
| SEC06 | Pas de boutons Valider/Rejeter dans liste | Aucune action de validation visible |
| SEC07 | Page Missions en lecture seule | Pas de bouton "Nouvelle déclaration" |
| SEC08 | Soumission avec fichier PDF | Upload réussi |
| SEC09 | Soumission avec fichier > 5 Mo | Erreur taille |
| SEC10 | Consultation historique agent | Historique mensuel affiché |

### 13.2 Tests de sécurité

| Test | Description | Résultat attendu |
|------|-------------|------------------|
| SEC-S01 | Accès secrétaire sans token | 401 Unauthorized |
| SEC-S02 | Tentative accès `/directeur/missions` | 403 Forbidden |
| SEC-S03 | Tentative validation justificatif via API | 403 Forbidden |
| SEC-S04 | API retourne agents d'autre direction | Filtre backend empêche |

---

## RÉSUMÉ CONFIGURATION MODULE SECRÉTAIRE

```
┌────────────────────────────────────────────────────────┐
│  MODULE SECRÉTAIRE - CONFIGURATION FINALE              │
├────────────────────────────────────────────────────────┤
│  Nombre de pages:              7                       │
│  Rôle autorisé:                Secrétaire uniquement   │
│  Périmètre:                    SA DIRECTION SEULEMENT  │
│  Endpoints API:                9 méthodes              │
│  Justificatifs:                                        │
│    - Soumission:               ✅ (statut en_attente)  │
│    - Validation/Rejet:         ❌ NON                  │
│  Missions:                     Consultation seule      │
│  Upload fichiers:              ✅ PDF/JPG/PNG (5 Mo)   │
│  Filtrage:                     Automatique (backend)   │
│  Statistiques:                 4 cartes simples        │
│  Graphiques:                   ❌ Non                  │
├────────────────────────────────────────────────────────┤
│  Différences avec Directeur:                           │
│  - Ne peut PAS valider/rejeter les justificatifs      │
│  - Ne peut PAS créer de missions                       │
│  - Dashboard simplifié (pas de graphiques)             │
│  - Justificatifs soumis = statut "en_attente"         │
│  - Aucune action de gestion, saisie uniquement        │
├────────────────────────────────────────────────────────┤
│  Sécurité:                                             │
│  ✅ Filtrage automatique par direction_id (JWT)        │
│  ✅ Impossibilité de voir d'autres directions          │
│  ✅ Upload fichiers sécurisé avec validation           │
│  ✅ Aucune permission de validation                    │
└────────────────────────────────────────────────────────┘
```

---

**Document créé le** : 08 février 2026
**Contact** : Équipe DRHAJS

---

*FIN DU DOCUMENT - MODULE SECRÉTAIRE*
