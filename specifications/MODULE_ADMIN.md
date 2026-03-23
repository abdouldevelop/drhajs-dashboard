# SPÉCIFICATION MODULE ADMIN - DRHAJS Dashboard

**Version** : 1.0
**Date** : 30 janvier 2026
**Statut** : Validé
**Rôle concerné** : Admin

---

## 📋 TABLE DES MATIÈRES

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture du module](#2-architecture-du-module)
3. [Dashboard Admin](#3-dashboard-admin)
4. [Gestion des utilisateurs](#4-gestion-des-utilisateurs)
5. [Structure organisationnelle](#5-structure-organisationnelle)
6. [Gestion des sites](#6-gestion-des-sites)
7. [Motifs de justification](#7-motifs-de-justification)
8. [Monitoring des tablettes](#8-monitoring-des-tablettes)
9. [Rôles et permissions (RBAC)](#9-rôles-et-permissions-rbac)
10. [Paramétrage système](#10-paramétrage-système)
11. [Jours fériés et exceptionnels](#11-jours-fériés-et-exceptionnels)
12. [Statistiques administratives](#12-statistiques-administratives)
13. [Logs et audit trail](#13-logs-et-audit-trail)
14. [Import en masse](#14-import-en-masse)
15. [APIs et endpoints](#15-apis-et-endpoints)
16. [Sécurité](#16-sécurité)
17. [Tests et validation](#17-tests-et-validation)

---

## 1. VUE D'ENSEMBLE

### 1.1 Objectif du module

Le module Admin est le **centre de contrôle** du système DRHAJS. Il permet à l'administrateur de :
- Gérer tous les utilisateurs et leurs accès
- Configurer la structure organisationnelle complète
- Paramétrer le système (horaires, alertes, jours fériés)
- Monitorer les équipements (tablettes de pointage)
- Gérer les rôles et permissions (RBAC avancé)
- Consulter l'audit trail complet
- Importer des données en masse via Excel

### 1.2 Périmètre fonctionnel

**11 pages principales** :
1. **Dashboard Admin** - Vue d'ensemble avec statistiques
2. **Utilisateurs** - Gestion des comptes utilisateurs
3. **Directions** - Structure organisationnelle niveau 1
4. **Sites** - Gestion des lieux de pointage
5. **Motifs** - Motifs de justification d'absence
6. **Tablettes** - Monitoring temps réel des devices
7. **Rôles** - Configuration RBAC avancée
8. **Paramétrage** - Configuration système centralisée
9. **Jours fériés** - Calendrier jours fériés et exceptionnels
10. **Statistiques** - Stats administratives globales
11. **Logs** - Audit trail complet du système

### 1.3 Rôle autorisé

- ✅ **Admin** uniquement - Accès complet et exclusif

### 1.4 Technologies

- **Frontend** : React 19, React Router 7, Tailwind CSS
- **State** : React hooks (useState, useEffect, useMemo)
- **Composants** : Layout, DataTable, StatCard
- **API** : 8 modules API distincts (adminApi, importApi, parametrageApi, permissionsApi, logsApi, statsApi, documentsApi, webhookApi)

---

## 2. ARCHITECTURE DU MODULE

### 2.1 Structure des fichiers

```
src/
├── pages/admin/
│   ├── AdminDashboard.jsx      # Tableau de bord admin
│   ├── UsersPage.jsx            # Gestion utilisateurs
│   ├── DirectionsPage.jsx       # Structure organisationnelle
│   ├── SitesPage.jsx            # Gestion sites
│   ├── MotifsPage.jsx           # Motifs de justification
│   ├── TabletsPage.jsx          # Monitoring tablettes
│   ├── RolesPage.jsx            # RBAC avancé
│   ├── ParametragePage.jsx      # Configuration système
│   ├── JoursFeriesPage.jsx      # Jours fériés
│   ├── StatsPage.jsx            # Statistiques admin
│   └── LogsPage.jsx             # Audit trail
├── services/
│   └── api.js                   # 8 modules API
└── utils/
    └── constants.js             # Routes, permissions, config
```

### 2.2 Routes

```javascript
const ADMIN_ROUTES = {
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/utilisateurs',
  ADMIN_DIRECTIONS: '/admin/directions',
  ADMIN_SOUS_DIRECTIONS: '/admin/sous-directions',
  ADMIN_SERVICES: '/admin/services',
  ADMIN_SITES: '/admin/sites',
  ADMIN_MOTIFS: '/admin/motifs',
  ADMIN_TABLETS: '/admin/tablettes',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_PARAMETRAGE: '/admin/parametrage',
  ADMIN_JOURS_FERIES: '/admin/jours-feries',
  ADMIN_STATS: '/admin/statistiques',
  ADMIN_LOGS: '/admin/logs'
};
```

### 2.3 Menu Admin (Sidebar)

```javascript
MENU_CONFIG.admin = [
  { id: 'dashboard', label: 'Tableau de bord', path: '/admin', icon: 'LayoutDashboard' },
  { id: 'users', label: 'Utilisateurs', path: '/admin/utilisateurs', icon: 'Users' },
  { id: 'directions', label: 'Structure', path: '/admin/directions', icon: 'Building2' },
  { id: 'sites', label: 'Sites', path: '/admin/sites', icon: 'MapPin' },
  { id: 'tablets', label: 'Tablettes', path: '/admin/tablettes', icon: 'Tablet' },
  { id: 'roles', label: 'Rôles', path: '/admin/roles', icon: 'Shield' },
  { id: 'parametrage', label: 'Paramétrage', path: '/admin/parametrage', icon: 'Settings' },
  { id: 'jours-feries', label: 'Jours fériés', path: '/admin/jours-feries', icon: 'Calendar' },
  { id: 'stats', label: 'Statistiques', path: '/admin/statistiques', icon: 'BarChart3' },
  { id: 'logs', label: 'Logs', path: '/admin/logs', icon: 'FileText' }
];
```

### 2.4 Hiérarchie organisationnelle

```
┌─────────────────────────────────────┐
│  Direction (Niveau 1)                │
│  ├─ Sous-Direction (Niveau 2)        │
│  │  └─ Service (Niveau 3)            │
│  └─ Site (Association)               │
└─────────────────────────────────────┘
```

### 2.5 Modules API

**8 modules distincts** :
1. **adminApi** - CRUD utilisateurs, directions, sites, tablettes, motifs
2. **importApi** - Import en masse Excel
3. **parametrageApi** - Configuration système, jours fériés, catégories retard
4. **permissionsApi** - RBAC (rôles et permissions)
5. **logsApi** - Audit trail et statistiques
6. **statsApi** - Statistiques globales
7. **documentsApi** - Gestion documents
8. **webhookApi** - Intégrations externes

---

## 3. DASHBOARD ADMIN

**Route** : `/admin`
**Fichier** : `src/pages/admin/AdminDashboard.jsx`

### 3.1 Objectif

Page d'accueil du module Admin offrant une **vue d'ensemble rapide** des ressources système.

### 3.2 Statistiques principales (4 cartes)

#### 3.2.1 Total Utilisateurs
```javascript
{
  title: "Utilisateurs",
  value: users.length || 0,
  icon: "Users",
  color: "#49655a" (vert foncé),
  clickable: true,
  path: "/admin/utilisateurs"
}
```

#### 3.2.2 Total Directions
```javascript
{
  title: "Directions",
  value: directions.length || 0,
  icon: "Building2",
  color: "#2196F3" (bleu),
  clickable: true,
  path: "/admin/directions"
}
```

#### 3.2.3 Total Motifs
```javascript
{
  title: "Motifs",
  value: motifs.length || 0,
  icon: "FileText",
  color: "#f39323" (orange),
  clickable: true,
  path: "/admin/motifs"
}
```

#### 3.2.4 Tablettes en Alerte
```javascript
{
  title: "Tablettes en Alerte",
  value: tablettesAlertes.length || 0,
  icon: "AlertTriangle",
  color: "#EF4444" (rouge),
  highlight: tablettesAlertes.length > 0,  // Ring rouge
  clickable: true,
  path: "/admin/tablettes"
}
```

**⚠️ Important** : Si tablettes > 0, afficher un ring rouge pulsant autour de la carte pour attirer l'attention.

### 3.3 Actions rapides (4 boutons)

```javascript
const quickActions = [
  {
    label: "Gérer les utilisateurs",
    icon: "Users",
    path: "/admin/utilisateurs",
    description: "Créer, modifier ou supprimer des comptes"
  },
  {
    label: "Structure organisationnelle",
    icon: "Building2",
    path: "/admin/directions",
    description: "Gérer directions, sous-directions, services"
  },
  {
    label: "Configurer le système",
    icon: "Settings",
    path: "/admin/parametrage",
    description: "Horaires, alertes, paramètres"
  },
  {
    label: "Voir les logs",
    icon: "FileText",
    path: "/admin/logs",
    description: "Audit trail et historique"
  }
];
```

### 3.4 Alertes système

**Alerte tablettes hors ligne** :
```javascript
{tablettesAlertes.length > 0 && (
  <div className="bg-red-50 border-l-4 border-red-500 p-4">
    <div className="flex items-start">
      <AlertTriangleIcon className="h-6 w-6 text-red-500 mr-3" />
      <div>
        <h4 className="font-bold text-red-800">
          {tablettesAlertes.length} tablette(s) en alerte
        </h4>
        <p className="text-red-700">
          Pas de synchronisation depuis plus de 18 heures
        </p>
        <button
          onClick={() => navigate('/admin/tablettes')}
          className="mt-2 text-red-800 underline"
        >
          Voir les tablettes →
        </button>
      </div>
    </div>
  </div>
)}
```

### 3.5 APIs utilisées

```javascript
// Chargement parallèle au montage
useEffect(() => {
  const loadData = async () => {
    const [users, directions, motifs, alertes] = await Promise.all([
      adminApi.getUsers(),
      adminApi.getDirections(),
      adminApi.getMotifs(),
      adminApi.getTablettesAlertes()
    ]);

    setUsers(users);
    setDirections(directions);
    setMotifs(motifs);
    setTablettesAlertes(alertes);
  };

  loadData();
}, []);
```

---

## 4. GESTION DES UTILISATEURS

**Route** : `/admin/utilisateurs`
**Fichier** : `src/pages/admin/UsersPage.jsx`

### 4.1 Objectif

Gérer les **comptes utilisateurs** du système avec attribution de rôles et permissions.

### 4.2 Workflow de création d'utilisateur

**Étape 1 : Sélection de l'agent**

```javascript
// Recherche avec debounce 300ms
<input
  type="text"
  placeholder="Rechercher un agent..."
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>

// Appel API avec debounce
useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery.length >= 2) {
      adminApi.searchAgents(searchQuery).then(setAgentsResults);
    }
  }, 300);

  return () => clearTimeout(timer);
}, [searchQuery]);
```

**Endpoint** : `GET /api/admin/agents/search?q={query}`

**Affichage résultats** :
```javascript
{agentsResults.map(agent => (
  <div
    key={agent.id}
    onClick={() => handleSelectAgent(agent)}
    className="cursor-pointer hover:bg-gray-100 p-2"
  >
    <span className="font-semibold">{agent.nom_complet}</span>
    <span className="text-gray-500 ml-2">{agent.matricule}</span>
  </div>
))}
```

**Étape 2 : Formulaire de création**

```javascript
// Formulaire après sélection agent
{selectedAgent && (
  <form onSubmit={handleSubmit}>
    {/* Agent sélectionné (read-only) */}
    <div>
      <label>Agent</label>
      <div className="bg-gray-100 p-2 rounded">
        {selectedAgent.nom_complet} ({selectedAgent.matricule})
      </div>
    </div>

    {/* Email avec suggestion */}
    <div>
      <label>Email *</label>
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        placeholder={`${selectedAgent.matricule}@drhajs.ci`}
        required
      />
    </div>

    {/* Mot de passe */}
    <div>
      <label>Mot de passe *</label>
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({...formData, password: e.target.value})}
        minLength={6}
        required
      />
      <p className="text-xs text-gray-500">Minimum 6 caractères</p>
    </div>

    {/* Rôle */}
    <div>
      <label>Rôle *</label>
      <select
        value={formData.role}
        onChange={(e) => setFormData({...formData, role: e.target.value})}
        required
      >
        <option value="">Sélectionner un rôle</option>
        <option value="admin">Administrateur</option>
        <option value="dg">Directeur Général</option>
        <option value="rh">Ressources Humaines</option>
        <option value="directeur">Directeur</option>
        <option value="secretaire">Secrétaire</option>
      </select>
    </div>

    {/* Direction (si directeur ou secrétaire) */}
    {['directeur', 'secretaire'].includes(formData.role) && (
      <div>
        <label>Direction *</label>
        <select
          value={formData.direction_id}
          onChange={(e) => setFormData({...formData, direction_id: e.target.value})}
          required
        >
          <option value="">Sélectionner une direction</option>
          {directions.map(dir => (
            <option key={dir.id} value={dir.id}>
              {dir.nom}
            </option>
          ))}
        </select>
      </div>
    )}

    <div className="flex justify-end gap-3 pt-4">
      <button type="button" onClick={() => setShowModal(false)}>
        Annuler
      </button>
      <button type="submit" className="btn-primary">
        Créer l'utilisateur
      </button>
    </div>
  </form>
)}
```

**Étape 3 : Soumission**

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();

  // Validation
  if (!selectedAgent) {
    alert('Veuillez sélectionner un agent');
    return;
  }

  if (formData.password.length < 6) {
    alert('Le mot de passe doit contenir au moins 6 caractères');
    return;
  }

  const needsDirection = ['directeur', 'secretaire'].includes(formData.role);
  if (needsDirection && !formData.direction_id) {
    alert('La direction est obligatoire pour ce rôle');
    return;
  }

  try {
    await adminApi.createUser({
      agent_id: selectedAgent.id,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      direction_id: formData.direction_id || null
    });

    // Succès
    toast.success('Utilisateur créé avec succès');
    setShowModal(false);
    loadUsers();
  } catch (error) {
    toast.error(error.message || 'Erreur lors de la création');
  }
};
```

### 4.3 DataTable Utilisateurs (8 colonnes)

| Colonne | Champ | Affichage | Sortable | Rendu |
|---------|-------|-----------|----------|-------|
| Nom | `nom` + `prenom` | Nom PRÉNOM en gras | ✅ | Text |
| Matricule | `matricule` | Code police mono, gris | ✅ | Badge |
| Email | `email` | Texte gris | ✅ | Text |
| Rôle | `role` | Badge coloré | ✅ | Badge |
| Direction | `direction_nom` | Texte ou "-" | ✅ | Text |
| Statut | `actif` | Badge cliquable | ✅ | Toggle |
| Date création | `created_at` | DD/MM/YYYY | ✅ | Date |
| Actions | - | Modifier/Supprimer | ❌ | Buttons |

### 4.4 Badges de rôle

```javascript
const ROLE_BADGES = {
  admin: {
    label: 'Administrateur',
    className: 'bg-purple-500 text-white'
  },
  dg: {
    label: 'Directeur Général',
    className: 'bg-indigo-500 text-white'
  },
  rh: {
    label: 'RH',
    className: 'bg-blue-500 text-white'
  },
  directeur: {
    label: 'Directeur',
    className: 'bg-green-500 text-white'
  },
  secretaire: {
    label: 'Secrétaire',
    className: 'bg-yellow-500 text-white'
  },
  vigile: {
    label: 'Vigile',
    className: 'bg-gray-500 text-white'
  }
};
```

### 4.5 Toggle Statut Actif/Inactif

**Fonctionnalité** : Clic sur le badge de statut active/désactive l'utilisateur.

```javascript
const handleToggleStatus = async (userId, currentStatus) => {
  try {
    await adminApi.updateUser(userId, {
      actif: !currentStatus
    });

    toast.success(`Utilisateur ${!currentStatus ? 'activé' : 'désactivé'}`);
    loadUsers();
  } catch (error) {
    toast.error('Erreur lors de la mise à jour du statut');
  }
};
```

**Affichage** :
```javascript
<button
  onClick={() => handleToggleStatus(user.id, user.actif)}
  className={user.actif ? 'bg-green-500' : 'bg-gray-500'}
>
  {user.actif ? 'Actif' : 'Inactif'}
</button>
```

### 4.6 Actions CRUD

#### 4.6.1 CREATE
**Endpoint** : `POST /api/admin/users`

**Body** :
```json
{
  "agent_id": "uuid",
  "email": "user@drhajs.ci",
  "password": "password123",
  "role": "directeur",
  "direction_id": "uuid"
}
```

#### 4.6.2 READ
**Endpoint** : `GET /api/admin/users`

**Réponse** :
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "agent_id": "uuid",
      "nom": "DOE",
      "prenom": "John",
      "matricule": "A12345",
      "email": "john.doe@drhajs.ci",
      "role": "directeur",
      "direction_id": "uuid",
      "direction_nom": "Direction RH",
      "actif": true,
      "created_at": "2026-01-15T10:00:00Z"
    }
  ]
}
```

#### 4.6.3 UPDATE
**Endpoint** : `PUT /api/admin/users/:id`

**Body** :
```json
{
  "role": "rh",
  "direction_id": null,
  "actif": true
}
```

#### 4.6.4 DELETE
**Endpoint** : `DELETE /api/admin/users/:id`

**Confirmation** :
```javascript
const handleDelete = async (userId) => {
  const confirmed = window.confirm(
    'Êtes-vous sûr de vouloir supprimer cet utilisateur ?\n' +
    'Cette action est irréversible.'
  );

  if (!confirmed) return;

  try {
    await adminApi.deleteUser(userId);
    toast.success('Utilisateur supprimé');
    loadUsers();
  } catch (error) {
    toast.error('Erreur lors de la suppression');
  }
};
```

**⚠️ Note** : La suppression ne supprime pas l'agent de la base de données, seulement le compte utilisateur.

#### 4.6.5 RESET PASSWORD
**Endpoint** : `POST /api/admin/users/:id/reset-password`

**Fonctionnalité** : Génère un nouveau mot de passe temporaire.

```javascript
const handleResetPassword = async (userId) => {
  const confirmed = window.confirm(
    'Réinitialiser le mot de passe de cet utilisateur ?\n' +
    'Un nouveau mot de passe temporaire sera généré.'
  );

  if (!confirmed) return;

  try {
    const response = await adminApi.resetUserPassword(userId);

    // Afficher le mot de passe temporaire
    alert(
      `Mot de passe réinitialisé avec succès.\n\n` +
      `Nouveau mot de passe : ${response.temporary_password}\n\n` +
      `Communiquez-le à l'utilisateur de manière sécurisée.`
    );
  } catch (error) {
    toast.error('Erreur lors de la réinitialisation');
  }
};
```

### 4.7 Recherche et filtres

**Recherche** : `nom`, `prenom`, `matricule`, `email`, `role`

**Filtres supplémentaires** :
- Filtre par rôle (dropdown)
- Filtre par statut (actif/inactif)
- Filtre par direction

---

## 5. STRUCTURE ORGANISATIONNELLE

### 5.1 Hiérarchie à 3 niveaux

```
Direction (Niveau 1)
├─ Code: DRH
├─ Nom: Direction des Ressources Humaines
├─ Site: Site Central
└─ Sous-Directions (Niveau 2)
   ├─ Code: DRH-RECR
   ├─ Nom: Sous-Direction Recrutement
   └─ Services (Niveau 3)
      ├─ Code: DRH-RECR-01
      └─ Nom: Service Gestion Carrières
```

### 5.2 Page Directions

**Route** : `/admin/directions`
**Fichier** : `src/pages/admin/DirectionsPage.jsx`

#### 5.2.1 Champs Direction

```javascript
{
  code: string,        // Code unique (ex: DRH, FIN) - Auto uppercase
  nom: string,         // Libellé complet
  site_code: string    // Code site associé (optionnel)
}
```

#### 5.2.2 DataTable Directions (4 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Code | Badge gris monospace | ✅ |
| Nom | Texte bold | ✅ |
| Site | Texte gris ou "-" | ✅ |
| Utilisateurs | Badge bleu count | ❌ |

#### 5.2.3 Formulaire Création/Modification

```javascript
<form onSubmit={handleSubmit}>
  <div>
    <label>Code *</label>
    <input
      type="text"
      value={formData.code}
      onChange={(e) => setFormData({
        ...formData,
        code: e.target.value.toUpperCase()
      })}
      placeholder="DRH"
      required
    />
  </div>

  <div>
    <label>Nom complet *</label>
    <input
      type="text"
      value={formData.nom}
      onChange={(e) => setFormData({...formData, nom: e.target.value})}
      placeholder="Direction des Ressources Humaines"
      required
    />
  </div>

  <div>
    <label>Site associé</label>
    <select
      value={formData.site_code}
      onChange={(e) => setFormData({...formData, site_code: e.target.value})}
    >
      <option value="">Aucun site</option>
      {sites.map(site => (
        <option key={site.code} value={site.code}>
          {site.libelle}
        </option>
      ))}
    </select>
  </div>

  <button type="submit">
    {editingDirection ? 'Enregistrer' : 'Créer'}
  </button>
</form>
```

#### 5.2.4 APIs Directions

```javascript
// CREATE
adminApi.createDirection({ code, nom, site_code })
// POST /api/admin/directions

// READ
adminApi.getDirections()
// GET /api/admin/directions

// UPDATE
adminApi.updateDirection(id, { code, nom, site_code })
// PUT /api/admin/directions/:id

// DELETE
adminApi.deleteDirection(id)
// DELETE /api/admin/directions/:id
```

### 5.3 Sous-Directions

**Route** : `/admin/sous-directions`

**Structure similaire aux Directions avec champ supplémentaire** :
```javascript
{
  code: string,
  nom: string,
  direction_id: string  // ID de la direction parente (REQUIS)
}
```

**APIs** :
```javascript
adminApi.getSousDirections(directionId)    // Filtrées par direction
adminApi.createSousDirection(data)
adminApi.updateSousDirection(id, data)
adminApi.deleteSousDirection(id)
```

### 5.4 Services

**Route** : `/admin/services`

**Structure** :
```javascript
{
  code: string,
  nom: string,
  sous_direction_id: string  // ID de la sous-direction parente (REQUIS)
}
```

**APIs** :
```javascript
adminApi.getServices(sousDirectionId)    // Filtrés par sous-direction
adminApi.createService(data)
adminApi.updateService(id, data)
adminApi.deleteService(id)
```

---

## 6. GESTION DES SITES

**Route** : `/admin/sites`
**Fichier** : `src/pages/admin/SitesPage.jsx`

### 6.1 Objectif

Gérer les **lieux physiques** de pointage (bureaux, agences, sites).

### 6.2 Champs Site

```javascript
{
  code: string,      // Code unique (ex: CENTRAL, NORD, SUD)
  libelle: string,   // Nom complet du site
  adresse: string    // Adresse physique
}
```

### 6.3 DataTable Sites (5 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Code | Badge monospace | ✅ |
| Libellé | Texte bold | ✅ |
| Adresse | Texte gris | ✅ |
| Tablettes | Badge bleu count | ❌ |
| Agents | Badge vert count | ❌ |

### 6.4 Formulaire

```javascript
<form onSubmit={handleSubmit}>
  <div>
    <label>Code *</label>
    <input
      type="text"
      value={formData.code}
      onChange={(e) => setFormData({
        ...formData,
        code: e.target.value.toUpperCase()
      })}
      placeholder="CENTRAL"
      required
    />
  </div>

  <div>
    <label>Libellé *</label>
    <input
      type="text"
      value={formData.libelle}
      onChange={(e) => setFormData({...formData, libelle: e.target.value})}
      placeholder="Site Central Plateau"
      required
    />
  </div>

  <div>
    <label>Adresse</label>
    <textarea
      value={formData.adresse}
      onChange={(e) => setFormData({...formData, adresse: e.target.value})}
      placeholder="Plateau, Abidjan"
      rows={3}
    />
  </div>

  <button type="submit">
    {editingSite ? 'Enregistrer' : 'Créer'}
  </button>
</form>
```

### 6.5 APIs Sites

```javascript
// CREATE
adminApi.createSite({ code, libelle, adresse })
// POST /api/admin/sites

// READ
adminApi.getSites()
// GET /api/admin/sites

// UPDATE
adminApi.updateSite(id, { code, libelle, adresse })
// PUT /api/admin/sites/:id

// DELETE
adminApi.deleteSite(id)
// DELETE /api/admin/sites/:id
```

### 6.6 Statistiques par site

**Affichage** : Nombre de tablettes et agents affectés à chaque site.

```javascript
{sites.map(site => (
  <tr key={site.id}>
    <td>{site.code}</td>
    <td>{site.libelle}</td>
    <td>{site.adresse}</td>
    <td>
      <span className="badge badge-blue">
        {site.tablettes_count || 0} tablettes
      </span>
    </td>
    <td>
      <span className="badge badge-green">
        {site.agents_count || 0} agents
      </span>
    </td>
    <td>{/* Actions */}</td>
  </tr>
))}
```

---

## 7. MOTIFS DE JUSTIFICATION

**Route** : `/admin/motifs`
**Fichier** : `src/pages/admin/MotifsPage.jsx`

### 7.1 Objectif

Configurer les **motifs de justification d'absence** disponibles dans le système.

### 7.2 Champs Motif

```javascript
{
  libelle: string,   // Description du motif
  actif: boolean     // Motif utilisable (true) ou archivé (false)
}
```

### 7.3 DataTable Motifs (3 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Libellé | Texte (barré si inactif) | ✅ |
| Statut | Badge/Toggle cliquable | ✅ |
| Actions | Modifier/Supprimer | ❌ |

### 7.4 Toggle Statut Actif/Inactif

**Fonctionnalité** : Clic sur le statut active/désactive le motif.

```javascript
const handleToggleStatus = async (motifId, currentStatus) => {
  try {
    await adminApi.updateMotif(motifId, {
      actif: !currentStatus
    });

    toast.success(`Motif ${!currentStatus ? 'activé' : 'désactivé'}`);
    loadMotifs();
  } catch (error) {
    toast.error('Erreur lors de la mise à jour');
  }
};
```

**Affichage** :
```javascript
<button
  onClick={() => handleToggleStatus(motif.id, motif.actif)}
  className={`flex items-center gap-2 ${motif.actif ? 'text-green-600' : 'text-gray-400'}`}
>
  <div className={`w-2 h-2 rounded-full ${motif.actif ? 'bg-green-500' : 'bg-gray-400'}`} />
  {motif.actif ? 'Actif' : 'Inactif'}
</button>
```

### 7.5 Motifs standard (données de base)

```javascript
const MOTIFS_STANDARD = [
  'Maladie',
  'Congé annuel',
  'Congé sans solde',
  'Formation professionnelle',
  'Décès (proche famille)',
  'Raison personnelle',
  'Maternité/Paternité',
  'Accident de travail',
  'Convocation officielle'
];
```

### 7.6 Formulaire

```javascript
<form onSubmit={handleSubmit}>
  <div>
    <label>Libellé du motif *</label>
    <input
      type="text"
      value={formData.libelle}
      onChange={(e) => setFormData({...formData, libelle: e.target.value})}
      placeholder="Ex: Maladie, Congé annuel..."
      required
    />
  </div>

  <div>
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={formData.actif}
        onChange={(e) => setFormData({...formData, actif: e.target.checked})}
      />
      Motif actif
    </label>
  </div>

  <button type="submit">
    {editingMotif ? 'Enregistrer' : 'Créer'}
  </button>
</form>
```

### 7.7 APIs Motifs

```javascript
// CREATE
adminApi.createMotif({ libelle, actif: true })
// POST /api/admin/motifs-justification

// READ
adminApi.getMotifs()
// GET /api/admin/motifs-justification

// UPDATE
adminApi.updateMotif(id, { libelle, actif })
// PUT /api/admin/motifs-justification/:id

// DELETE
adminApi.deleteMotif(id)
// DELETE /api/admin/motifs-justification/:id
```

---

## 8. MONITORING DES TABLETTES

**Route** : `/admin/tablettes`
**Fichier** : `src/pages/admin/TabletsPage.jsx`

### 8.1 Objectif

Monitorer en **temps réel** les tablettes de pointage avec alertes de synchronisation.

### 8.2 Statuts de synchronisation

```javascript
const SYNC_STATUS = {
  OK: {
    threshold: 6,           // < 6 heures
    label: 'En ligne',
    color: 'green',
    icon: 'CheckCircle'
  },
  WARNING: {
    threshold: 18,          // 6-18 heures
    label: 'Attention',
    color: 'orange',
    icon: 'AlertTriangle'
  },
  ALERT: {
    threshold: Infinity,    // > 18 heures
    label: 'Hors ligne',
    color: 'red',
    icon: 'XCircle',
    pulse: true             // Animation pulsation
  }
};
```

**Calcul du statut** :
```javascript
function getTabletStatus(derniere_sync) {
  const now = new Date();
  const lastSync = new Date(derniere_sync);
  const heuresEcoulees = (now - lastSync) / (1000 * 60 * 60);

  if (heuresEcoulees < 6) return 'OK';
  if (heuresEcoulees < 18) return 'WARNING';
  return 'ALERT';
}
```

### 8.3 Données de chaque tablette

```javascript
{
  id: "uuid",
  nom: "Tablette RH - Accueil",
  code: "TAB-RH-001",
  site: "Site Central",
  site_code: "CENTRAL",
  derniere_sync: "2026-01-30T08:30:00Z",
  fraicheur: 95,    // Pourcentage de fraîcheur (calculé)
  statut: "OK"      // Calculé selon derniere_sync
}
```

**Calcul de fraîcheur** :
```javascript
function calculerFraicheur(derniere_sync, seuil_max = 24) {
  const heuresEcoulees = (Date.now() - new Date(derniere_sync)) / (1000 * 60 * 60);
  const fraicheur = Math.max(0, 100 - (heuresEcoulees / seuil_max * 100));
  return Math.round(fraicheur);
}
```

### 8.4 Affichages disponibles

#### 8.4.1 Vue Grille (par défaut)

**Layout** : Grille responsive (1 col mobile, 2 cols tablette, 3 cols desktop)

```javascript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {tablettes.map(tablet => (
    <div
      key={tablet.id}
      className={`card p-4 border-2 ${
        tablet.statut === 'ALERT' ? 'border-red-500 animate-pulse' : 'border-gray-200'
      }`}
    >
      {/* Icône tablette */}
      <div className="flex items-center justify-between mb-3">
        <TabletIcon className={`h-12 w-12 ${getStatusColor(tablet.statut)}`} />
        <span className={`badge badge-${getStatusColor(tablet.statut)}`}>
          {SYNC_STATUS[tablet.statut].label}
        </span>
      </div>

      {/* Nom */}
      <h3 className="font-bold text-lg">{tablet.nom}</h3>

      {/* Code */}
      <p className="text-sm text-gray-500 font-mono">{tablet.code}</p>

      {/* Site */}
      <p className="text-sm text-gray-600 mt-2">
        <MapPinIcon className="inline h-4 w-4 mr-1" />
        {tablet.site}
      </p>

      {/* Dernière sync */}
      <div className="mt-3 pt-3 border-t">
        <p className="text-xs text-gray-500">Dernière synchronisation</p>
        <p className="text-sm font-semibold">
          {formatDistance(new Date(tablet.derniere_sync), new Date(), { locale: fr })}
        </p>
      </div>

      {/* Barre de fraîcheur */}
      <div className="mt-2">
        <div className="flex justify-between text-xs mb-1">
          <span>Fraîcheur</span>
          <span className="font-semibold">{tablet.fraicheur}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${getFraicheurColor(tablet.fraicheur)}`}
            style={{ width: `${tablet.fraicheur}%` }}
          />
        </div>
      </div>
    </div>
  ))}
</div>
```

#### 8.4.2 Vue Liste

**Toggle** :
```javascript
<div className="flex gap-2 mb-4">
  <button
    onClick={() => setViewMode('grid')}
    className={viewMode === 'grid' ? 'active' : ''}
  >
    <LayoutGridIcon /> Grille
  </button>
  <button
    onClick={() => setViewMode('list')}
    className={viewMode === 'list' ? 'active' : ''}
  >
    <ListIcon /> Liste
  </button>
</div>
```

**DataTable (7 colonnes)** :

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Statut | Badge coloré + icône | ✅ |
| Nom | Texte bold | ✅ |
| Code | Badge monospace | ✅ |
| Site | Texte gris | ✅ |
| Dernière sync | "Il y a X heures" | ✅ |
| Fraîcheur | Barre progress + % | ✅ |
| Actions | Voir détails | ❌ |

### 8.5 Filtres et tri

**Filtres disponibles** :
```javascript
// Recherche
<input
  type="text"
  placeholder="Rechercher..."
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
// Recherche sur: nom, code, site (lowercase)

// Filtre par statut
<select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
  <option value="all">Tous</option>
  <option value="online">En ligne</option>
  <option value="offline">Hors ligne</option>
</select>

// Filtre par site
<select value={filterSite} onChange={(e) => setFilterSite(e.target.value)}>
  <option value="">Tous les sites</option>
  {sites.map(site => (
    <option key={site.code} value={site.code}>{site.libelle}</option>
  ))}
</select>
```

**Tri automatique** : Alertes en premier, puis par ancienneté de sync.

```javascript
const sortedTablets = tablettes.sort((a, b) => {
  // Priorité aux alertes
  if (a.statut === 'ALERT' && b.statut !== 'ALERT') return -1;
  if (a.statut !== 'ALERT' && b.statut === 'ALERT') return 1;

  // Puis par ancienneté sync
  return new Date(a.derniere_sync) - new Date(b.derniere_sync);
});
```

### 8.6 Statistiques affichées

```javascript
const stats = {
  total: tablettes.length,
  online: tablettes.filter(t => ['OK', 'WARNING'].includes(t.statut)).length,
  offline: tablettes.filter(t => t.statut === 'ALERT').length,
  tauxOnline: Math.round((online / total) * 100)
};
```

**Affichage** :
```javascript
<div className="grid grid-cols-3 gap-4 mb-6">
  <StatCard
    title="Total tablettes"
    value={stats.total}
    icon="Tablet"
    color="#49655a"
  />
  <StatCard
    title="En ligne"
    value={`${stats.online} (${stats.tauxOnline}%)`}
    icon="CheckCircle"
    color="#10B981"
  />
  <StatCard
    title="Hors ligne"
    value={stats.offline}
    icon="AlertTriangle"
    color="#EF4444"
    highlight={stats.offline > 0}
  />
</div>
```

### 8.7 Auto-refresh

**Rechargement automatique toutes les 60 secondes** :

```javascript
useEffect(() => {
  loadTablettes();

  const interval = setInterval(() => {
    loadTablettes();
  }, 60000); // 60 secondes

  return () => clearInterval(interval);
}, []);
```

**Bouton Actualiser manuel** :
```javascript
<button onClick={loadTablettes} disabled={loading}>
  <RefreshCwIcon className={loading ? 'animate-spin' : ''} />
  Actualiser
</button>
```

### 8.8 APIs Tablettes

```javascript
// READ ALL
adminApi.getTablettes()
// GET /api/admin/tablettes

// READ ALERTES ONLY
adminApi.getTablettesAlertes()
// GET /api/admin/tablettes/alertes

// CREATE (non implémenté UI)
adminApi.createTablette({ nom, code, site_code })
// POST /api/admin/tablettes

// UPDATE (non implémenté UI)
adminApi.updateTablette(id, { nom, code, site_code })
// PUT /api/admin/tablettes/:id

// DELETE (non implémenté UI)
adminApi.deleteTablette(id)
// DELETE /api/admin/tablettes/:id
```

**Réponse API** :
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nom": "Tablette RH - Accueil",
      "code": "TAB-RH-001",
      "site_code": "CENTRAL",
      "site": "Site Central",
      "derniere_sync": "2026-01-30T08:30:00Z",
      "created_at": "2026-01-15T10:00:00Z"
    }
  ]
}
```

---

## 9. RÔLES ET PERMISSIONS (RBAC)

**Route** : `/admin/roles`
**Fichier** : `src/pages/admin/RolesPage.jsx`

### 9.1 Objectif

Gérer le **contrôle d'accès basé sur les rôles** (Role-Based Access Control) avec attribution granulaire des permissions.

### 9.2 Architecture RBAC

```
┌────────────────────────────────────────┐
│  Rôle (ex: Directeur)                   │
│  ├─ Permission 1: VIEW_DIRECTION_STATS │
│  ├─ Permission 2: VIEW_AGENTS          │
│  ├─ Permission 3: SUBMIT_JUSTIFICATIFS │
│  └─ Permission N...                     │
└────────────────────────────────────────┘
```

### 9.3 Interface utilisateur

**Layout en 2 panneaux** :

```
┌─ Panel Gauche (30%) ──┬─ Panel Droit (70%) ─────────────┐
│  RÔLES                 │  PERMISSIONS DU RÔLE           │
│                        │                                 │
│  [Admin] ◄─ sélection  │  ☑ Admin                        │
│  [DG]                  │  ☑ Gérer utilisateurs          │
│  [RH]                  │  ☑ Gérer directions            │
│  [Directeur]           │  ☐ Voir statistiques globales  │
│  [Secrétaire]          │  ☑ Voir statistiques direction │
│  [Vigile]              │                                 │
│                        │  ☑ Statistiques                 │
│  + Ajouter un rôle     │  ☑ Voir stats globales         │
│                        │  ☑ Voir stats direction        │
│                        │  ☐ Voir stats site             │
│                        │                                 │
│                        │  ☑ Agents                       │
│                        │  ☑ Voir liste agents           │
│                        │  ☑ Voir détail agent           │
│                        │  ☐ Modifier agent              │
└────────────────────────┴─────────────────────────────────┘
```

### 9.4 Rôles système (6 rôles pré-définis)

```javascript
const SYSTEM_ROLES = [
  {
    id: 'admin',
    nom: 'Administrateur',
    code: 'admin',
    systeme: true,          // Non supprimable
    description: 'Accès complet au système'
  },
  {
    id: 'dg',
    nom: 'Directeur Général',
    code: 'dg',
    systeme: true,
    description: 'Vue stratégique globale'
  },
  {
    id: 'rh',
    nom: 'Ressources Humaines',
    code: 'rh',
    systeme: true,
    description: 'Gestion agents et validation'
  },
  {
    id: 'directeur',
    nom: 'Directeur',
    code: 'directeur',
    systeme: true,
    description: 'Gestion de sa direction'
  },
  {
    id: 'secretaire',
    nom: 'Secrétaire',
    code: 'secretaire',
    systeme: true,
    description: 'Support directeur de direction'
  },
  {
    id: 'vigile',
    nom: 'Vigile',
    code: 'vigile',
    systeme: true,
    description: 'Pointage sur site'
  }
];
```

**⚠️ Important** : Les rôles système ne peuvent pas être supprimés, seulement modifiés (permissions).

### 9.5 Permissions disponibles (65+ permissions)

**Structure d'une permission** :
```javascript
{
  id: "uuid",
  nom: "VIEW_GLOBAL_STATS",        // Nom technique unique
  description: "Voir statistiques globales",  // Description humaine
  categorie: "Statistiques"        // Groupe logique
}
```

**Catégories de permissions** :

#### Catégorie ADMIN
```javascript
- MANAGE_USERS           // Gérer les utilisateurs
- MANAGE_DIRECTIONS      // Gérer les directions
- MANAGE_SOUS_DIRECTIONS // Gérer les sous-directions
- MANAGE_SERVICES        // Gérer les services
- MANAGE_SITES           // Gérer les sites
- MANAGE_MOTIFS          // Gérer les motifs
- MANAGE_TABLETS         // Gérer les tablettes
- MANAGE_ROLES           // Gérer les rôles
- MANAGE_PARAMETRES      // Gérer les paramètres
- VIEW_LOGS              // Voir les logs
- PURGE_LOGS             // Purger les logs
```

#### Catégorie STATISTIQUES
```javascript
- VIEW_GLOBAL_STATS         // Voir stats globales
- VIEW_DIRECTION_STATS      // Voir stats par direction
- VIEW_OWN_DIRECTION_ONLY   // Voir seulement sa direction
- VIEW_SITE_STATS           // Voir stats par site
- VIEW_OWN_SITE_ONLY        // Voir seulement son site
```

#### Catégorie AGENTS
```javascript
- VIEW_AGENT_NAMES     // Voir liste agents
- VIEW_AGENT_DETAIL    // Voir détail agent
- EDIT_AGENT           // Modifier agent
- DELETE_AGENT         // Supprimer agent
- PRINT_AGENT_PDF      // Imprimer fiche PDF
```

#### Catégorie JUSTIFICATIFS
```javascript
- VIEW_JUSTIFICATIFS      // Voir les justificatifs
- SUBMIT_JUSTIFICATIFS    // Soumettre un justificatif
- VALIDATE_JUSTIFICATIFS  // Valider un justificatif (RH only)
- REJECT_JUSTIFICATIFS    // Rejeter un justificatif (RH only)
```

#### Catégorie IMPORTS
```javascript
- IMPORT_AGENTS       // Importer agents en masse
- IMPORT_DIRECTIONS   // Importer directions
- IMPORT_DATA         // Import général
```

### 9.6 Matrice de permissions standard

| Permission | Admin | DG | RH | Directeur | Secrétaire | Vigile |
|-----------|-------|----|----|-----------|------------|--------|
| MANAGE_USERS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| MANAGE_DIRECTIONS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| VIEW_GLOBAL_STATS | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| VIEW_DIRECTION_STATS | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| VIEW_OWN_DIRECTION_ONLY | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| VIEW_OWN_SITE_ONLY | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| VIEW_AGENT_DETAIL | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| SUBMIT_JUSTIFICATIFS | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ |
| VALIDATE_JUSTIFICATIFS | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| IMPORT_DATA | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| VIEW_LOGS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

### 9.7 Workflow de gestion des permissions

#### 9.7.1 Sélection d'un rôle

```javascript
const handleSelectRole = async (role) => {
  setSelectedRole(role);
  setLoadingPermissions(true);

  try {
    const roleData = await permissionsApi.getRole(role.id);
    setRolePermissions(roleData.permissions || []);
  } catch (error) {
    console.error('Erreur chargement permissions:', error);
  } finally {
    setLoadingPermissions(false);
  }
};
```

#### 9.7.2 Toggle d'une permission

```javascript
const handleTogglePermission = async (permissionId) => {
  const isCurrentlyChecked = rolePermissions.some(p => p.id === permissionId);

  try {
    if (isCurrentlyChecked) {
      // Retirer la permission
      await permissionsApi.removeRolePermission(selectedRole.id, permissionId);
      toast.success('Permission retirée');
    } else {
      // Ajouter la permission
      await permissionsApi.addRolePermission(selectedRole.id, permissionId);
      toast.success('Permission ajoutée');
    }

    // Recharger les permissions du rôle
    handleSelectRole(selectedRole);
  } catch (error) {
    toast.error('Erreur lors de la modification');
  }
};
```

#### 9.7.3 Affichage des permissions par catégorie

```javascript
// Grouper permissions par catégorie
const permissionsByCategory = permissions.reduce((acc, perm) => {
  const cat = perm.categorie || 'Autres';
  if (!acc[cat]) acc[cat] = [];
  acc[cat].push(perm);
  return acc;
}, {});

// Affichage
{Object.entries(permissionsByCategory).map(([categorie, perms]) => (
  <div key={categorie} className="mb-6">
    <h4 className="font-bold text-lg mb-3">{categorie}</h4>
    <div className="space-y-2">
      {perms.map(perm => (
        <label key={perm.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
          <input
            type="checkbox"
            checked={rolePermissions.some(rp => rp.id === perm.id)}
            onChange={() => handleTogglePermission(perm.id)}
            className="w-5 h-5"
          />
          <div className="flex-1">
            <div className="font-medium">{perm.description}</div>
            <div className="text-xs text-gray-500">{perm.nom}</div>
          </div>
        </label>
      ))}
    </div>
  </div>
))}
```

### 9.8 Création d'un rôle personnalisé

```javascript
const handleCreateRole = async () => {
  const nom = prompt('Nom du nouveau rôle :');
  if (!nom || nom.trim() === '') return;

  try {
    await permissionsApi.createRole({ nom: nom.trim() });
    toast.success('Rôle créé avec succès');
    loadRoles();
  } catch (error) {
    toast.error('Erreur lors de la création du rôle');
  }
};
```

**Bouton** :
```javascript
<button onClick={handleCreateRole} className="btn-primary w-full">
  + Ajouter un rôle
</button>
```

### 9.9 Suppression d'un rôle

**⚠️ Règle** : Seuls les rôles personnalisés peuvent être supprimés.

```javascript
const handleDeleteRole = async (role) => {
  if (role.systeme) {
    toast.error('Les rôles système ne peuvent pas être supprimés');
    return;
  }

  const confirmed = window.confirm(
    `Supprimer le rôle "${role.nom}" ?\n\n` +
    `Cette action est irréversible.`
  );

  if (!confirmed) return;

  try {
    await permissionsApi.deleteRole(role.id);
    toast.success('Rôle supprimé');
    loadRoles();
  } catch (error) {
    toast.error('Erreur lors de la suppression');
  }
};
```

### 9.10 APIs RBAC

```javascript
// RÔLES
permissionsApi.getRoles()                             // GET /api/permissions/roles
permissionsApi.getRole(id)                            // GET /api/permissions/roles/:id
permissionsApi.createRole({ nom })                    // POST /api/permissions/roles
permissionsApi.updateRole(id, { nom })                // PUT /api/permissions/roles/:id
permissionsApi.deleteRole(id)                         // DELETE /api/permissions/roles/:id

// PERMISSIONS
permissionsApi.getPermissions()                       // GET /api/permissions
permissionsApi.getPermission(id)                      // GET /api/permissions/:id
permissionsApi.createPermission({ nom, description, categorie })  // POST /api/permissions
permissionsApi.updatePermission(id, data)             // PUT /api/permissions/:id
permissionsApi.deletePermission(id)                   // DELETE /api/permissions/:id

// ASSIGNATION PERMISSIONS À RÔLE
permissionsApi.addRolePermission(roleId, permId)      // POST /api/permissions/roles/:roleId/permissions/:permId
permissionsApi.removeRolePermission(roleId, permId)   // DELETE /api/permissions/roles/:roleId/permissions/:permId
permissionsApi.setRolePermissions(roleId, [permIds])  // PUT /api/permissions/roles/:roleId/permissions

// CATÉGORIES
permissionsApi.getCategories()                        // GET /api/permissions/categories
```

---

## 10. PARAMÉTRAGE SYSTÈME

**Route** : `/admin/parametrage`
**Fichier** : `src/pages/admin/ParametragePage.jsx`

### 10.1 Objectif

Configurer les **paramètres globaux** du système de pointage.

### 10.2 Organisation en onglets (4 tabs)

```javascript
const TABS = [
  { id: 'horaires', label: 'Horaires de référence', icon: 'Clock' },
  { id: 'alertes', label: 'Alertes', icon: 'Bell' },
  { id: 'retards', label: 'Catégories de retard', icon: 'AlertCircle' },
  { id: 'justificatifs', label: 'Types de justification', icon: 'FileText' }
];
```

### 10.3 TAB 1 : Horaires de référence

**Paramètres temporels** :

```javascript
{
  heure_arrivee: "08:00",         // Heure standard arrivée
  heure_depart: "16:30",          // Heure standard départ
  heure_pause_debut: "12:00",     // Début pause (min)
  heure_pause_fin: "13:00",       // Fin pause (max)
  duree_pause: "60",              // Minutes déduits automatiquement
  seuil_heures_sup: "16:30"       // Seuil heures supplémentaires
}
```

**Formulaire** :
```javascript
<form className="space-y-4">
  <div className="grid grid-cols-2 gap-4">
    {/* Heure arrivée */}
    <div>
      <label>Heure d'arrivée standard</label>
      <input
        type="time"
        value={parametres.heure_arrivee}
        onChange={(e) => handleUpdateParametre('heure_arrivee', e.target.value)}
      />
      <p className="text-xs text-gray-500">Référence pour calcul des retards</p>
    </div>

    {/* Heure départ */}
    <div>
      <label>Heure de départ standard</label>
      <input
        type="time"
        value={parametres.heure_depart}
        onChange={(e) => handleUpdateParametre('heure_depart', e.target.value)}
      />
    </div>

    {/* Pause début */}
    <div>
      <label>Début pause (minimum)</label>
      <input
        type="time"
        value={parametres.heure_pause_debut}
        onChange={(e) => handleUpdateParametre('heure_pause_debut', e.target.value)}
      />
    </div>

    {/* Pause fin */}
    <div>
      <label>Fin pause (maximum)</label>
      <input
        type="time"
        value={parametres.heure_pause_fin}
        onChange={(e) => handleUpdateParametre('heure_pause_fin', e.target.value)}
      />
    </div>

    {/* Durée pause */}
    <div>
      <label>Durée pause (minutes)</label>
      <input
        type="number"
        value={parametres.duree_pause}
        onChange={(e) => handleUpdateParametre('duree_pause', e.target.value)}
        min={0}
        max={120}
      />
      <p className="text-xs text-gray-500">Déduit automatiquement du total</p>
    </div>

    {/* Seuil heures sup */}
    <div>
      <label>Seuil heures supplémentaires</label>
      <input
        type="time"
        value={parametres.seuil_heures_sup}
        onChange={(e) => handleUpdateParametre('seuil_heures_sup', e.target.value)}
      />
      <p className="text-xs text-gray-500">Heures travaillées au-delà</p>
    </div>
  </div>
</form>
```

**Utilisation** :
- **Calcul retard** : `arrivee > heure_arrivee` → Retard
- **Calcul heures travaillées** : `(depart - arrivee) - (duree_pause / 60)`
- **Heures supplémentaires** : `max(0, depart - seuil_heures_sup)`

### 10.4 TAB 2 : Alertes

**Paramètres d'alertes** :

```javascript
{
  seuil_alerte_sync: "18"  // Heures avant alerte tablette hors ligne
}
```

**Formulaire** :
```javascript
<form>
  <div>
    <label>Seuil d'alerte synchronisation (heures)</label>
    <input
      type="number"
      value={parametres.seuil_alerte_sync}
      onChange={(e) => handleUpdateParametre('seuil_alerte_sync', e.target.value)}
      min={1}
      max={72}
    />
    <p className="text-xs text-gray-500">
      Une alerte sera déclenchée si une tablette n'a pas synchronisé depuis plus de {parametres.seuil_alerte_sync} heures
    </p>
  </div>
</form>
```

### 10.5 TAB 3 : Catégories de retard (Lecture seule)

**Données** :
```javascript
const CATEGORIES_RETARD = [
  {
    libelle: 'Léger',
    min: 1,
    max: 30,
    couleur: '#FBBF24',  // Jaune
    description: 'Retard de 1 à 30 minutes'
  },
  {
    libelle: 'Modéré',
    min: 31,
    max: 60,
    couleur: '#F97316',  // Orange
    description: 'Retard de 31 à 60 minutes'
  },
  {
    libelle: 'Important',
    min: 61,
    max: null,           // Infini
    couleur: '#EF4444',  // Rouge
    description: 'Retard de plus de 60 minutes'
  }
];
```

**Affichage (non modifiable UI)** :
```javascript
<div className="space-y-3">
  {CATEGORIES_RETARD.map(cat => (
    <div key={cat.libelle} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
      <div
        className="w-4 h-4 rounded-full"
        style={{ backgroundColor: cat.couleur }}
      />
      <div className="flex-1">
        <div className="font-bold">{cat.libelle}</div>
        <div className="text-sm text-gray-600">{cat.description}</div>
      </div>
      <div className="text-sm font-mono text-gray-500">
        {cat.min}-{cat.max || '∞'} min
      </div>
    </div>
  ))}
</div>
```

**⚠️ Note** : Catégories non modifiables via UI mais peuvent l'être via API `parametrageApi.getCategoriesRetard()`.

### 10.6 TAB 4 : Types de justification

**Affichage** : Liste des motifs de justification avec statut actif/inactif.

```javascript
{motifs.map(motif => (
  <div key={motif.id} className="flex items-center justify-between p-3 hover:bg-gray-50">
    <div className="flex items-center gap-3">
      <div className={`w-2 h-2 rounded-full ${motif.actif ? 'bg-green-500' : 'bg-gray-400'}`} />
      <span className={motif.actif ? '' : 'line-through text-gray-400'}>
        {motif.libelle}
      </span>
    </div>
    <span className={`badge ${motif.actif ? 'badge-green' : 'badge-gray'}`}>
      {motif.actif ? 'Actif' : 'Inactif'}
    </span>
  </div>
))}
```

**Lien vers gestion complète** :
```javascript
<button
  onClick={() => navigate('/admin/motifs')}
  className="btn-secondary w-full mt-4"
>
  Gérer les motifs de justification →
</button>
```

### 10.7 Mise à jour paramètres

**Auto-save** : Mise à jour immédiate lors du changement de valeur.

```javascript
const handleUpdateParametre = async (cle, valeur) => {
  try {
    await parametrageApi.updateParametre(cle, { valeur });

    // Mise à jour locale
    setParametres(prev => ({ ...prev, [cle]: valeur }));

    toast.success('Paramètre mis à jour');
  } catch (error) {
    toast.error('Erreur lors de la mise à jour');
  }
};
```

### 10.8 APIs Paramétrage

```javascript
// PARAMÈTRES GÉNÉRAUX
parametrageApi.getParametres()                   // GET /api/parametrage/parametres
parametrageApi.getParametre(cle)                 // GET /api/parametrage/parametres/:cle
parametrageApi.updateParametre(cle, { valeur })  // PUT /api/parametrage/parametres/:cle
parametrageApi.createParametre({ cle, valeur })  // POST /api/parametrage/parametres
parametrageApi.deleteParametre(cle)              // DELETE /api/parametrage/parametres/:cle

// CATÉGORIES RETARD
parametrageApi.getCategoriesRetard()             // GET /api/parametrage/categories-retard
```

**Réponse API paramètres** :
```json
{
  "success": true,
  "data": [
    {
      "cle": "heure_arrivee",
      "valeur": "08:00",
      "type": "time"
    },
    {
      "cle": "duree_pause",
      "valeur": "60",
      "type": "number"
    }
  ]
}
```

---

## 11. JOURS FÉRIÉS ET EXCEPTIONNELS

**Route** : `/admin/jours-feries`
**Fichier** : `src/pages/admin/JoursFeriesPage.jsx`

### 11.1 Objectif

Gérer les **jours fériés** (congés officiels) et **jours exceptionnels** (travail obligatoire).

### 11.2 Organisation en onglets (2 tabs)

```javascript
const TABS = [
  { id: 'feries', label: 'Jours fériés', icon: 'Calendar' },
  { id: 'exceptionnels', label: 'Jours exceptionnels', icon: 'AlertCircle' }
];
```

### 11.3 TAB 1 : Jours fériés

#### 11.3.1 Sélecteur d'année

```javascript
<select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
  <option value="2024">2024</option>
  <option value="2025">2025</option>
  <option value="2026">2026</option>
  <option value="2027">2027</option>
  <option value="2028">2028</option>
</select>
```

**Chargement filtré** :
```javascript
useEffect(() => {
  parametrageApi.getJoursFeries(selectedYear).then(setJoursFeries);
}, [selectedYear]);
```

#### 11.3.2 DataTable Jours fériés (3 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Libellé | Nom du jour férié | ✅ |
| Date | "Mercredi 4 mars 2026" | ✅ |
| Actions | Supprimer | ❌ |

**Tri par date** : Chronologique (plus proche en premier).

#### 11.3.3 Formulaire Ajout

```javascript
<form onSubmit={handleAddJourFerie} className="bg-gray-50 p-4 rounded-lg mb-4">
  <h4 className="font-bold mb-3">Ajouter un jour férié</h4>
  <div className="grid grid-cols-2 gap-3">
    <div>
      <label>Date *</label>
      <input
        type="date"
        value={newJourFerie.date}
        onChange={(e) => setNewJourFerie({...newJourFerie, date: e.target.value})}
        min={`${selectedYear}-01-01`}
        max={`${selectedYear}-12-31`}
        required
      />
    </div>
    <div>
      <label>Libellé *</label>
      <input
        type="text"
        value={newJourFerie.libelle}
        onChange={(e) => setNewJourFerie({...newJourFerie, libelle: e.target.value})}
        placeholder="Ex: Fête de l'Indépendance"
        required
      />
    </div>
  </div>
  <button type="submit" className="btn-primary mt-3">
    Ajouter
  </button>
</form>
```

#### 11.3.4 Fonction Copier année

**Fonctionnalité** : Copier tous les jours fériés d'une année vers une autre.

```javascript
const handleCopyYear = async () => {
  const anneeSource = selectedYear;
  const anneeCible = prompt(
    `Copier les jours fériés de ${anneeSource} vers quelle année ?`,
    String(Number(anneeSource) + 1)
  );

  if (!anneeCible || anneeCible === anneeSource) return;

  const confirmed = window.confirm(
    `Copier les ${joursFeries.length} jours fériés de ${anneeSource} vers ${anneeCible} ?\n\n` +
    `Les dates seront ajustées automatiquement.`
  );

  if (!confirmed) return;

  try {
    await parametrageApi.copierJoursFeries(anneeSource, anneeCible);
    toast.success(`Jours fériés copiés vers ${anneeCible}`);
    setSelectedYear(anneeCible);
  } catch (error) {
    toast.error('Erreur lors de la copie');
  }
};
```

**Bouton** :
```javascript
<button onClick={handleCopyYear} className="btn-secondary">
  <CopyIcon /> Copier vers une autre année
</button>
```

#### 11.3.5 Jours fériés standard (Côte d'Ivoire)

```javascript
const JOURS_FERIES_CI = [
  { date: '01-01', libelle: 'Jour de l\'an' },
  { date: '04-07', libelle: 'Fête de l\'Indépendance' },
  { date: '05-01', libelle: 'Fête du Travail' },
  { date: '08-07', libelle: 'Fête nationale' },
  { date: '08-15', libelle: 'Assomption' },
  { date: '11-01', libelle: 'Toussaint' },
  { date: '11-15', libelle: 'Journée nationale de la Paix' },
  { date: '12-25', libelle: 'Noël' },
  // + jours variables (Pâques, Tabaski, etc.)
];
```

### 11.4 TAB 2 : Jours exceptionnels

**Définition** : Jours où la présence est **obligatoire** malgré un contexte particulier (recensement, audit, collecte urgente, etc.).

#### 11.4.1 Champs Jour exceptionnel

```javascript
{
  date: "2026-02-15",               // Date du jour
  motif: "Recensement national",    // Raison
  direction_id: "uuid" | null       // Direction concernée (null = toutes)
}
```

#### 11.4.2 DataTable (4 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Date | "Samedi 15 février 2026" | ✅ |
| Motif | Raison du jour exceptionnel | ❌ |
| Direction | Nom direction ou "Toutes" | ✅ |
| Actions | Supprimer | ❌ |

**Tri** : Par date (plus proche en premier).

#### 11.4.3 Formulaire Ajout

```javascript
<form onSubmit={handleAddJourExceptionnel}>
  <h4 className="font-bold mb-3">Ajouter un jour exceptionnel</h4>
  <div className="grid grid-cols-2 gap-3">
    <div>
      <label>Date *</label>
      <input
        type="date"
        value={newJourExceptionnel.date}
        onChange={(e) => setNewJourExceptionnel({...newJourExceptionnel, date: e.target.value})}
        required
      />
    </div>
    <div>
      <label>Direction concernée</label>
      <select
        value={newJourExceptionnel.direction_id}
        onChange={(e) => setNewJourExceptionnel({...newJourExceptionnel, direction_id: e.target.value})}
      >
        <option value="">Toutes les directions</option>
        {directions.map(dir => (
          <option key={dir.id} value={dir.id}>
            {dir.nom}
          </option>
        ))}
      </select>
    </div>
  </div>
  <div>
    <label>Motif *</label>
    <textarea
      value={newJourExceptionnel.motif}
      onChange={(e) => setNewJourExceptionnel({...newJourExceptionnel, motif: e.target.value})}
      placeholder="Ex: Recensement urgent des effectifs"
      rows={3}
      required
    />
  </div>
  <button type="submit" className="btn-primary mt-3">
    Ajouter
  </button>
</form>
```

#### 11.4.4 Impact métier

**Règle** : Si un agent est absent un jour exceptionnel → **Absence injustifiée** automatique (même si justificatif soumis).

**Exception** : Agent peut soumettre justificatif qui sera évalué au cas par cas par RH.

### 11.5 APIs Jours fériés et exceptionnels

```javascript
// JOURS FÉRIÉS
parametrageApi.getJoursFeries(annee)                    // GET /api/parametrage/jours-feries?annee=2026
parametrageApi.createJourFerie({ date, libelle })       // POST /api/parametrage/jours-feries
parametrageApi.updateJourFerie(id, { date, libelle })   // PUT /api/parametrage/jours-feries/:id
parametrageApi.deleteJourFerie(id)                      // DELETE /api/parametrage/jours-feries/:id
parametrageApi.copierJoursFeries(src, cible)            // POST /api/parametrage/jours-feries/copier/:src/:cible

// JOURS EXCEPTIONNELS
parametrageApi.getJoursExceptionnels()                  // GET /api/parametrage/jours-exceptionnels
parametrageApi.createJourExceptionnel({ date, motif, direction_id })  // POST /api/parametrage/jours-exceptionnels
parametrageApi.updateJourExceptionnel(id, data)         // PUT /api/parametrage/jours-exceptionnels/:id
parametrageApi.deleteJourExceptionnel(id)               // DELETE /api/parametrage/jours-exceptionnels/:id
```

---

## 12. STATISTIQUES ADMINISTRATIVES

**Route** : `/admin/statistiques`
**Fichier** : `src/pages/admin/StatsPage.jsx`

### 12.1 Objectif

Afficher des **statistiques globales d'administration** sur une période donnée.

### 12.2 Sélecteur de période

```javascript
<div className="flex gap-3 mb-6">
  <div>
    <label>Date début</label>
    <input
      type="date"
      value={periode.debut}
      onChange={(e) => setPeriode({...periode, debut: e.target.value})}
    />
  </div>
  <div>
    <label>Date fin</label>
    <input
      type="date"
      value={periode.fin}
      onChange={(e) => setPeriode({...periode, fin: e.target.value})}
    />
  </div>
  <button onClick={loadStats} className="btn-primary self-end">
    Appliquer
  </button>
</div>
```

**Période par défaut** : Mois courant (du 1er au dernier jour du mois).

### 12.3 Indicateurs principaux (4 cartes)

#### 12.3.1 Total Agents Actifs
```javascript
{
  title: "Agents actifs",
  value: stats.total_agents || 0,
  icon: "Users",
  color: "#49655a"
}
```

#### 12.3.2 Taux de Présence
```javascript
{
  title: "Taux de présence",
  value: `${stats.taux_presence || 0}%`,
  subtitle: `${stats.jours_travailles || 0} jours ouvrés`,
  icon: "TrendingUp",
  color: getTauxColor(stats.taux_presence)
}

function getTauxColor(taux) {
  if (taux >= 80) return '#10B981';  // Vert
  if (taux >= 60) return '#F97316';  // Orange
  return '#EF4444';                  // Rouge
}
```

#### 12.3.3 Taux d'Absence
```javascript
{
  title: "Taux d'absence",
  value: `${stats.taux_absence || 0}%`,
  subtitle: `${stats.absences_justifiees || 0} justifiées`,
  icon: "UserX",
  color: "#EF4444"
}
```

#### 12.3.4 Taux de Retard
```javascript
{
  title: "Taux de retard",
  value: `${stats.taux_retard || 0}%`,
  subtitle: `${stats.total_retards || 0} retards`,
  icon: "Clock",
  color: "#F97316"
}
```

### 12.4 Section Heures travaillées

```javascript
<div className="grid grid-cols-3 gap-4">
  <div>
    <label>Total heures travaillées</label>
    <p className="text-2xl font-bold">{formatHeures(stats.total_heures)}</p>
  </div>
  <div>
    <label>Heures supplémentaires</label>
    <p className="text-2xl font-bold text-orange-600">
      {formatHeures(stats.heures_sup)}
    </p>
  </div>
  <div>
    <label>Moyenne heures/jour/agent</label>
    <p className="text-2xl font-bold">{formatHeures(stats.moyenne_heures_jour)}</p>
  </div>
</div>
```

### 12.5 Section Répartition absences

```javascript
<div className="grid grid-cols-3 gap-4">
  <div className="text-center">
    <div className="text-4xl font-bold text-green-600">
      {stats.absences_justifiees || 0}
    </div>
    <div className="text-sm text-gray-500">Absences justifiées</div>
  </div>
  <div className="text-center">
    <div className="text-4xl font-bold text-red-600">
      {stats.absences_non_justifiees || 0}
    </div>
    <div className="text-sm text-gray-500">Absences non justifiées</div>
  </div>
  <div className="text-center">
    <div className="text-4xl font-bold text-blue-600">
      {stats.missions || 0}
    </div>
    <div className="text-sm text-gray-500">Missions</div>
  </div>
</div>
```

### 12.6 Section Comparatif par direction

**DataTable (5 colonnes)** :

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Direction | Nom | ✅ |
| Agents | Count | ✅ |
| Présence % | % vert/orange/rouge | ✅ |
| Absence % | % | ✅ |
| Retard % | % | ✅ |

**Tri par défaut** : Taux de présence décroissant (meilleurs en premier).

### 12.7 API utilisée

```javascript
const stats = await statsApi.getGlobal({
  date_debut: periode.debut,
  date_fin: periode.fin
});
```

**Endpoint** : `GET /api/stats/global?date_debut=YYYY-MM-DD&date_fin=YYYY-MM-DD`

**Réponse** :
```json
{
  "success": true,
  "data": {
    "total_agents": 450,
    "taux_presence": 84.5,
    "taux_absence": 10.2,
    "taux_retard": 5.3,
    "total_heures": 324000,
    "heures_sup": 12500,
    "moyenne_heures_jour": 450,
    "absences_justifiees": 320,
    "absences_non_justifiees": 85,
    "missions": 120,
    "total_retards": 245,
    "jours_travailles": 20,
    "par_direction": [
      {
        "direction_nom": "Direction RH",
        "agents": 45,
        "taux_presence": 92.5,
        "taux_absence": 5.2,
        "taux_retard": 2.3
      }
    ]
  }
}
```

---

## 13. LOGS ET AUDIT TRAIL

**Route** : `/admin/logs`
**Fichier** : `src/pages/admin/LogsPage.jsx`

### 13.1 Objectif

Consulter l'**historique complet** de toutes les actions effectuées dans le système.

### 13.2 Statistiques rapides (4 cartes)

```javascript
{
  { title: "Total logs", value: statsLogs.total, icon: "FileText", color: "#49655a" },
  { title: "Logs aujourd'hui", value: statsLogs.today, icon: "Calendar", color: "#2196F3" },
  { title: "Logs cette semaine", value: statsLogs.this_week, icon: "TrendingUp", color: "#F97316" },
  { title: "Logs ce mois", value: statsLogs.this_month, icon: "BarChart3", color: "#10B981" }
}
```

### 13.3 Filtres disponibles

```javascript
<div className="grid grid-cols-4 gap-3 mb-6">
  {/* Action */}
  <div>
    <label>Action</label>
    <select value={filters.action} onChange={(e) => setFilters({...filters, action: e.target.value})}>
      <option value="">Toutes</option>
      {actions.map(action => (
        <option key={action} value={action}>{action}</option>
      ))}
    </select>
  </div>

  {/* Catégorie */}
  <div>
    <label>Catégorie</label>
    <select value={filters.categorie} onChange={(e) => setFilters({...filters, categorie: e.target.value})}>
      <option value="">Toutes</option>
      {categories.map(cat => (
        <option key={cat} value={cat}>{cat}</option>
      ))}
    </select>
  </div>

  {/* Date début */}
  <div>
    <label>Date début</label>
    <input
      type="date"
      value={filters.date_debut}
      onChange={(e) => setFilters({...filters, date_debut: e.target.value})}
    />
  </div>

  {/* Date fin */}
  <div>
    <label>Date fin</label>
    <input
      type="date"
      value={filters.date_fin}
      onChange={(e) => setFilters({...filters, date_fin: e.target.value})}
    />
  </div>
</div>

<button onClick={loadLogs} className="btn-primary">
  Appliquer les filtres
</button>
```

**Actions disponibles** :
- création
- modification
- suppression
- connexion
- deconnexion
- validation
- import
- export

**Catégories disponibles** : admin, users, directions, sites, agents, justificatifs, parametrage, etc.

### 13.4 DataTable Logs (7 colonnes)

| Colonne | Affichage | Sortable |
|---------|-----------|----------|
| Date/Heure | "30/01/2026 10:30" | ✅ |
| Utilisateur | Nom ou "-" | ✅ |
| Action | Badge coloré | ✅ |
| Table | Nom de la table | ✅ |
| Description | Texte tronqué | ❌ |
| IP | Adresse IP | ❌ |
| Détails | Bouton "Voir" | ❌ |

**Pagination** : 50 logs par page par défaut.

### 13.5 Badges d'action

```javascript
const ACTION_BADGES = {
  creation: {
    label: 'Création',
    className: 'bg-green-500 text-white',
    icon: 'Plus'
  },
  modification: {
    label: 'Modification',
    className: 'bg-blue-500 text-white',
    icon: 'Edit'
  },
  suppression: {
    label: 'Suppression',
    className: 'bg-red-600 text-white',
    icon: 'Trash2'
  },
  connexion: {
    label: 'Connexion',
    className: 'bg-purple-500 text-white',
    icon: 'LogIn'
  },
  deconnexion: {
    label: 'Déconnexion',
    className: 'bg-gray-500 text-white',
    icon: 'LogOut'
  },
  validation: {
    label: 'Validation',
    className: 'bg-teal-500 text-white',
    icon: 'CheckCircle'
  },
  import: {
    label: 'Import',
    className: 'bg-orange-500 text-white',
    icon: 'Upload'
  },
  export: {
    label: 'Export',
    className: 'bg-yellow-500 text-white',
    icon: 'Download'
  }
};
```

### 13.6 Modal Détails Log

**Bouton "Voir"** → Ouverture modal avec détails complets.

```javascript
<div className="modal">
  <h3>Détails du log</h3>

  <div className="grid grid-cols-2 gap-4">
    <div>
      <label>Date/Heure</label>
      <p>{formatDateTime(log.created_at)}</p>
    </div>
    <div>
      <label>Utilisateur</label>
      <p>{log.utilisateur_nom || '-'}</p>
    </div>
    <div>
      <label>Action</label>
      <span className={`badge ${ACTION_BADGES[log.action].className}`}>
        {ACTION_BADGES[log.action].label}
      </span>
    </div>
    <div>
      <label>Table concernée</label>
      <p>{log.table_name}</p>
    </div>
    <div>
      <label>ID Enregistrement</label>
      <p className="font-mono">{log.record_id}</p>
    </div>
    <div>
      <label>Adresse IP</label>
      <p className="font-mono">{log.ip_address}</p>
    </div>
  </div>

  <div className="mt-4">
    <label>Description</label>
    <p>{log.description}</p>
  </div>

  {/* Avant/Après */}
  {(log.old_values || log.avant) && (
    <div className="mt-4">
      <label>Données avant</label>
      <pre className="bg-gray-100 p-3 rounded overflow-auto max-h-48">
        {JSON.stringify(log.old_values || log.avant, null, 2)}
      </pre>
    </div>
  )}

  {(log.new_values || log.apres) && (
    <div className="mt-4">
      <label>Données après</label>
      <pre className="bg-gray-100 p-3 rounded overflow-auto max-h-48">
        {JSON.stringify(log.new_values || log.apres, null, 2)}
      </pre>
    </div>
  )}

  <button onClick={closeModal}>Fermer</button>
</div>
```

### 13.7 Purge des logs

**Fonctionnalité** : Supprimer les logs de plus de X jours.

```javascript
const handlePurgeLogs = async () => {
  const jours = prompt(
    'Supprimer les logs de plus de combien de jours ?',
    '90'
  );

  if (!jours || isNaN(jours)) return;

  const confirmed = window.confirm(
    `Supprimer tous les logs de plus de ${jours} jours ?\n\n` +
    `Cette action est irréversible.`
  );

  if (!confirmed) return;

  try {
    await logsApi.purge(jours);
    toast.success(`Logs de plus de ${jours} jours supprimés`);
    loadLogs();
  } catch (error) {
    toast.error('Erreur lors de la purge');
  }
};
```

**Bouton** :
```javascript
<button onClick={handlePurgeLogs} className="btn-danger">
  <TrashIcon /> Purger les anciens logs
</button>
```

### 13.8 APIs Logs

```javascript
// LOGS
logsApi.getLogs(params)                  // GET /api/logs?action=...&categorie=...&date_debut=...&date_fin=...&limit=50&offset=0
logsApi.getLog(id)                       // GET /api/logs/:id
logsApi.getStats()                       // GET /api/logs/stats/resume
logsApi.getActions()                     // GET /api/logs/filtres/actions
logsApi.getCategories()                  // GET /api/logs/filtres/categories
logsApi.getTables()                      // GET /api/logs/filtres/tables
logsApi.purge(jours)                     // DELETE /api/logs/purge?jours=90
```

**Structure Log** :
```json
{
  "id": "uuid",
  "created_at": "2026-01-30T10:30:00Z",
  "utilisateur_id": 123,
  "utilisateur_nom": "Jean Dupont",
  "action": "modification",
  "table_name": "users",
  "record_id": "456",
  "description": "Modification rôle user Jean → admin",
  "ip_address": "192.168.1.1",
  "user_agent": "Mozilla/5.0...",
  "old_values": {
    "role": "secretaire"
  },
  "new_values": {
    "role": "admin"
  }
}
```

---

## 14. IMPORT EN MASSE

### 14.1 Types d'import

**6 entités importables** :
1. Directions
2. Sous-Directions
3. Services
4. Sites
5. Agents
6. Tablettes

### 14.2 Format d'import (Excel)

**Exemple : Import Agents**

| Matricule | Nom | Prénom | Email | Direction | Site | Fonction |
|-----------|-----|--------|-------|-----------|------|----------|
| AGT001 | DUPONT | Jean | jean.dupont@... | DRH | CENTRAL | Agent |
| AGT002 | MARTIN | Marie | marie.martin@... | FIN | NORD | Assistante |

### 14.3 Téléchargement de templates

```javascript
const handleDownloadTemplate = async (type) => {
  try {
    const templateUrl = await importApi.getTemplate(type);
    window.open(templateUrl, '_blank');
  } catch (error) {
    toast.error('Erreur téléchargement du template');
  }
};
```

**Endpoint** : `GET /api/import/template/:type?token={jwt}`

**Types disponibles** : `directions`, `sous-directions`, `services`, `sites`, `agents`, `tablettes`

### 14.4 Upload et Import

```javascript
const handleImport = async (type, file) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    setImporting(true);

    let result;
    switch (type) {
      case 'agents':
        result = await importApi.importAgents(formData);
        break;
      case 'directions':
        result = await importApi.importDirections(formData);
        break;
      case 'sites':
        result = await importApi.importSites(formData);
        break;
      // etc...
    }

    toast.success(
      `Import réussi : ${result.imported} enregistrements importés`
    );

    // Afficher détails si erreurs
    if (result.errors && result.errors.length > 0) {
      console.warn('Erreurs d\'import:', result.errors);
    }
  } catch (error) {
    toast.error('Erreur lors de l\'import');
  } finally {
    setImporting(false);
  }
};
```

### 14.5 Interface utilisateur (non implémenté)

**Suggestion** : Ajouter une page `/admin/imports` avec :
- Sélecteur de type d'import
- Upload de fichier Excel
- Téléchargement de templates
- Historique des imports
- Rapport d'erreurs ligne par ligne

### 14.6 APIs Import

```javascript
// TEMPLATES
importApi.getTemplate(type)               // GET /api/import/template/:type?token={jwt}

// IMPORTS
importApi.importDirections(formData)      // POST /api/import/directions
importApi.importSousDirections(formData)  // POST /api/import/sous-directions
importApi.importServices(formData)        // POST /api/import/services
importApi.importSites(formData)           // POST /api/import/sites
importApi.importAgents(formData)          // POST /api/import/agents
importApi.importTablettes(formData)       // POST /api/import/tablettes
```

**Réponse Import** :
```json
{
  "success": true,
  "data": {
    "imported": 245,
    "skipped": 5,
    "errors": [
      {
        "line": 12,
        "error": "Email invalide"
      },
      {
        "line": 45,
        "error": "Direction inexistante"
      }
    ]
  }
}
```

---

## 15. APIS ET ENDPOINTS

### 15.1 Base URL

```
https://api-pointage.stats.ci
```

### 15.2 Authentication

Toutes les requêtes nécessitent un JWT Bearer token :

```javascript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

### 15.3 adminApi - CRUD de base

**(Voir sections précédentes pour endpoints détaillés)**

**Utilisateurs** : GET/POST/PUT/DELETE /api/admin/users
**Directions** : GET/POST/PUT/DELETE /api/admin/directions
**Sous-Directions** : GET/POST/PUT/DELETE /api/admin/sous-directions
**Services** : GET/POST/PUT/DELETE /api/admin/services
**Sites** : GET/POST/PUT/DELETE /api/admin/sites
**Tablettes** : GET/POST/PUT/DELETE /api/admin/tablettes
**Motifs** : GET/POST/PUT/DELETE /api/admin/motifs-justification
**Recherche** : GET /api/admin/agents/search?q={query}

### 15.4 parametrageApi

**Paramètres** : GET/POST/PUT/DELETE /api/parametrage/parametres
**Jours fériés** : GET/POST/PUT/DELETE /api/parametrage/jours-feries
**Copie jours fériés** : POST /api/parametrage/jours-feries/copier/:src/:cible
**Catégories retard** : GET/POST/PUT/DELETE /api/parametrage/categories-retard
**Jours exceptionnels** : GET/POST/PUT/DELETE /api/parametrage/jours-exceptionnels

### 15.5 permissionsApi

**Rôles** : GET/POST/PUT/DELETE /api/permissions/roles
**Permissions** : GET/POST/PUT/DELETE /api/permissions
**Assignation** : POST/DELETE /api/permissions/roles/:roleId/permissions/:permId
**Set permissions** : PUT /api/permissions/roles/:roleId/permissions
**Catégories** : GET /api/permissions/categories

### 15.6 logsApi

**Logs** : GET /api/logs (avec filtres)
**Détail** : GET /api/logs/:id
**Stats** : GET /api/logs/stats/resume
**Filtres** : GET /api/logs/filtres/actions|categories|tables
**Purge** : DELETE /api/logs/purge?jours=90

### 15.7 importApi

**Templates** : GET /api/import/template/:type?token={jwt}
**Imports** : POST /api/import/:type (formData)

### 15.8 statsApi

**Global** : GET /api/stats/global?date_debut=...&date_fin=...

---

## 16. SÉCURITÉ

### 16.1 Contrôle d'accès

**Protection route** :
```javascript
<ProtectedRoute allowedRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```

**Vérification backend** :
```javascript
// Middleware
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs'
    });
  }
  next();
}
```

### 16.2 Audit trail systématique

**Toutes les actions admin sont loggées** :
- Création/modification/suppression utilisateur
- Modification paramètres système
- Assignation permissions
- Import de données
- Purge de logs

**Structure log** :
```javascript
{
  utilisateur_id: req.user.id,
  action: 'modification',
  table_name: 'users',
  record_id: userId,
  description: `Modification rôle user ${userName} → ${newRole}`,
  ip_address: req.ip,
  old_values: { role: 'secretaire' },
  new_values: { role: 'admin' }
}
```

### 16.3 Validation des données

**Côté frontend** :
- Validation formulaires (required, minLength, format)
- Messages d'erreur clairs

**Côté backend** :
- Validation stricte avec schémas (Joi, Zod, etc.)
- Vérification unicité (codes, emails)
- Vérification références (direction_id, agent_id)
- Sanitization des inputs

### 16.4 Protection contre les attaques

**CSRF** : JWT en header (pas de cookie auto)
**XSS** : Échappement automatique React + CSP headers
**Injection SQL** : Parameterized queries
**Rate limiting** : Limitation requêtes par IP
**Brute force** : Account lockout après N tentatives

---

## 17. TESTS ET VALIDATION

### 17.1 Tests fonctionnels

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| ADM01 | Accès dashboard admin avec rôle Admin | Affichage stats + alertes |
| ADM02 | Accès dashboard admin avec rôle RH | Erreur 403 / Redirect |
| ADM03 | Création utilisateur avec agent valide | User créé + email + rôle |
| ADM04 | Création utilisateur sans direction (directeur) | Erreur validation |
| ADM05 | Toggle statut utilisateur actif/inactif | Statut mis à jour immédiatement |
| ADM06 | Réinitialisation mot de passe utilisateur | Nouveau password généré |
| ADM07 | Création direction avec code unique | Direction créée |
| ADM08 | Création direction avec code existant | Erreur unicité |
| ADM09 | Création site avec adresse | Site créé |
| ADM10 | Toggle motif actif/inactif | Statut mis à jour |
| ADM11 | Vue tablettes avec alertes | Tablettes > 18h en rouge pulsant |
| ADM12 | Filtre tablettes par site | Liste filtrée correctement |
| ADM13 | Auto-refresh tablettes 60s | Données mises à jour |
| ADM14 | Sélection rôle dans RBAC | Permissions affichées |
| ADM15 | Toggle permission d'un rôle | Permission ajoutée/retirée |
| ADM16 | Création rôle personnalisé | Rôle créé |
| ADM17 | Suppression rôle système | Erreur refus |
| ADM18 | Suppression rôle personnalisé | Rôle supprimé |
| ADM19 | Modification paramètre heure_arrivee | Paramètre mis à jour instantanément |
| ADM20 | Ajout jour férié 2026 | Jour ajouté à l'année 2026 |
| ADM21 | Copie jours fériés 2026 → 2027 | Tous jours copiés avec ajustement dates |
| ADM22 | Ajout jour exceptionnel toutes directions | Jour créé global |
| ADM23 | Ajout jour exceptionnel direction spécifique | Jour créé pour 1 direction |
| ADM24 | Filtrage logs par action "création" | Logs filtrés correctement |
| ADM25 | Affichage détails log avec avant/après | Modal avec diff JSON |
| ADM26 | Purge logs > 90 jours | Logs anciens supprimés |
| ADM27 | Téléchargement template Excel agents | Fichier Excel téléchargé |
| ADM28 | Import agents via Excel | Agents importés + rapport erreurs |

### 17.2 Tests de sécurité

| Test | Description | Résultat attendu |
|------|-------------|------------------|
| SEC01 | Accès admin sans token | 401 Unauthorized |
| SEC02 | Accès admin avec rôle RH | 403 Forbidden |
| SEC03 | Modification utilisateur par RH | 403 Forbidden |
| SEC04 | Création utilisateur avec email invalide | Erreur validation |
| SEC05 | Injection SQL dans recherche agent | Échappement + pas d'injection |
| SEC06 | XSS dans nom direction | Échappement automatique |
| SEC07 | Accès direct API sans authentification | 401 |

### 17.3 Tests de performance

**Métriques cibles** :

| Métrique | Cible |
|----------|-------|
| Chargement dashboard admin | < 1.5s |
| Chargement liste utilisateurs (100 users) | < 1s |
| Recherche agent (debounce 300ms) | < 500ms |
| Toggle statut actif/inactif | < 300ms |
| Chargement permissions rôle | < 500ms |
| Chargement logs (50 logs) | < 1s |
| Import Excel (500 lignes) | < 10s |

---

## RÉSUMÉ CONFIGURATION MODULE ADMIN

```
┌────────────────────────────────────────────────────────┐
│  MODULE ADMIN - CONFIGURATION FINALE                   │
├────────────────────────────────────────────────────────┤
│  Nombre de pages:              11                      │
│  Rôle autorisé:                Admin uniquement        │
│  Modules API:                  8 (admin, import, etc.) │
│  Endpoints total:              100+                    │
│  Niveaux hiérarchie:           3 (Direction/Sous/Srv)  │
│  Rôles système:                6 (non supprimables)    │
│  Permissions:                  65+                     │
│  Import en masse:              ✅ Excel (6 types)      │
│  Monitoring tablettes:         ✅ Temps réel 60s       │
│  Audit trail:                  ✅ Complet avec diff    │
│  Paramètres système:           ✅ Centralisé           │
│  Jours fériés:                 ✅ Par année avec copie │
│  Statistiques admin:           ✅ Global + par période │
├────────────────────────────────────────────────────────┤
│  Fonctionnalités Critiques:                            │
│  ✅ GESTION UTILISATEURS (Création/Rôles/Permissions)  │
│  ✅ RBAC AVANCÉ (Matrice 65+ permissions)              │
│  ✅ MONITORING TABLETTES (Alertes temps réel)          │
│  ✅ AUDIT TRAIL (Historique complet avec diff)         │
│  ✅ IMPORT EN MASSE (Excel avec templates)             │
└────────────────────────────────────────────────────────┘
```

---

**Document validé le** : 30 janvier 2026
**Prochaine révision** : Après implémentation Phase 1
**Contact** : Équipe DRHAJS

---

*FIN DU DOCUMENT - MODULE ADMIN*
