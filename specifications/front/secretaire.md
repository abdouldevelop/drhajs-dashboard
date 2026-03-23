# 🎯 MODULE SECRÉTAIRE - GUIDE IMPLÉMENTATION FRONTEND

**Version** : 1.0
**Date** : 08 février 2026
**Status** : API 100% conforme ✅
**Destinataire** : Claude Code Frontend

---

## 📋 TABLE DES MATIÈRES

1. [Aperçu](#1-aperçu)
2. [API Service](#2-api-service)
3. [Pages](#3-pages)
4. [Hooks](#4-hooks)
5. [Composants](#5-composants)
6. [Formulaires](#6-formulaires)

---

## 1. APERÇU

### Informations générales
- **Rôle** : Secrétaire
- **Périmètre** : Sa direction uniquement
- **Pages** : 7
- **Endpoints API** : 9 (100% implémentés)
- **Status API** : ✅ CONFORME (100% après corrections)

### Stack requis
```javascript
- React 19
- React Router 7
- Tailwind CSS
- Hooks (useState, useEffect, useMemo)
- FormData pour upload multipart
```

### Routes
```javascript
const SECRETAIRE_ROUTES = {
  DASHBOARD: '/secretaire',
  AGENTS: '/secretaire/agents',
  AGENT_DETAIL: '/secretaire/agent/:matricule',
  ABSENTS: '/secretaire/absents',
  RETARDS: '/secretaire/retards',
  MISSIONS: '/secretaire/missions',
  JUSTIFICATIFS: '/secretaire/justificatifs'
};
```

### Différences clés avec Directeur

| Fonctionnalité | Secrétaire | Directeur |
|---|---|---|
| Voir stats | ✅ | ✅ |
| Voir agents | ✅ | ✅ |
| Voir absences | ✅ | ✅ |
| Voir retards | ✅ | ✅ |
| Voir missions | ✅ | ✅ |
| Créer mission | ❌ | ✅ |
| Voir justificatifs | ✅ | ✅ |
| **Soumettre justificatif** | ✅ (avec fichier) | ✅ |
| **Valider justificatif** | ❌ | ✅ |
| **Rejeter justificatif** | ❌ | ✅ |

---

## 2. API SERVICE

### Configuration
```javascript
// src/services/secretaireApi.js

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function getToken() {
  return localStorage.getItem('auth_token');
}

export const secretaireApi = {
  // STATS - Statistiques de la direction
  getStats: (params = {}) =>
    fetch(`${API_BASE}/api/secretaire/stats`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => {
      if (!r.ok) throw new Error('Erreur stats');
      return r.json();
    }),

  // AGENTS - Liste des agents
  getAgents: (date) =>
    fetch(`${API_BASE}/api/secretaire/agents?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // AGENT DETAIL - Détail d'un agent
  getAgent: (matricule) =>
    fetch(`${API_BASE}/api/secretaire/agent/${matricule}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // ABSENTS - Liste des absents
  getAbsents: (date) =>
    fetch(`${API_BASE}/api/secretaire/absents?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // RETARDS - Liste des retards
  getRetards: (date) =>
    fetch(`${API_BASE}/api/secretaire/retards?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // MISSIONS - Missions de la direction
  getMissions: (date) =>
    fetch(`${API_BASE}/api/secretaire/missions?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // JUSTIFICATIFS - Liste des justificatifs
  getJustificatifs: (params = {}) =>
    fetch(`${API_BASE}/api/secretaire/justificatifs${new URLSearchParams(params)}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json()),

  // SOUMETTRE JUSTIFICATIF - ✅ AVEC SUPPORT FICHIER (MULTIPART)
  createJustificatif: (formData) =>
    fetch(`${API_BASE}/api/secretaire/justificatifs`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${getToken()}` },
      // ✅ IMPORTANT: Ne PAS définir Content-Type - le navigateur le fera (multipart/form-data)
      body: formData  // FormData avec fichier optionnel
    })
    .then(r => r.json()),

  // MOTIFS - Liste des motifs de justification
  getMotifs: () =>
    fetch(`${API_BASE}/api/secretaire/motifs`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    .then(r => r.json())
};
```

---

## 3. PAGES

### 3.1 SecretaireDashboard.jsx

**Route** : `/secretaire`

**Layout**
```
┌─────────────────────────────────────────┐
│ Ma Direction                            │
│ DRH (Code: DRH)                         │
├─────────────────────────────────────────┤
│ [6 Stat Cards]                          │
│ [3 Action Buttons]                      │
│ [Table 10 agents]                       │
└─────────────────────────────────────────┘
```

**Données requises**
```javascript
{
  user: { direction: { nom, code } },
  stats: {
    total_agents: number,
    presents: number,
    absents: number,  // ✅ MAINTENANT CALCULÉ CORRECTEMENT
    retards: number,
    moyenne_heures: number,
    total_heures: number
  },
  agents: [{ matricule, nom_complet, arrivee, depart, statut }]
}
```

**Exemple implémentation**
```javascript
export default function SecretaireDashboard() {
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([
      secretaireApi.getStats({ date: today }),
      secretaireApi.getAgents(today)
    ]).then(([s, a]) => {
      setStats(s.data);
      setAgents(a.data.slice(0, 10));
      setLoading(false);
    }).catch(error => {
      console.error('Erreur chargement dashboard:', error);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loading />;
  if (!stats) return <Error message="Impossible de charger les stats" />;

  const statCards = [
    { label: 'Effectif', value: stats.total_agents, color: '#49655a' },
    { label: 'Présents', value: stats.presents, color: '#10B981' },
    { label: 'Absents', value: stats.absents, color: '#EF4444' },
    { label: 'Retards', value: stats.retards, color: '#F97316' },
    { label: 'Moy heures', value: `${(stats.moyenne_heures / 60).toFixed(1)}h`, color: '#2196F3' },
    { label: 'Tot heures', value: `${(stats.total_heures / 60).toFixed(0)}h`, color: '#9C27B0' }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ma Direction</h1>
        <p className="text-gray-500">{user.direction.nom} ({user.direction.code})</p>
      </div>

      {/* 6 Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {statCards.map(card => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* 3 Action Buttons (sans mission car Secrétaire n'en crée pas) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <ActionButton to="/secretaire/agents" label="Agents" />
        <ActionButton to="/secretaire/absents" label="Absences" />
        <ActionButton to="/secretaire/justificatifs" label="Justificatifs" />
      </div>

      {/* Table des 10 premiers agents */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Agents du jour</h2>
        <DataTable
          columns={COLUMNS}
          data={agents}
          onRowClick={(row) => navigate(`/secretaire/agent/${row.matricule}`)}
        />
      </div>
    </div>
  );
}

const COLUMNS = [
  { key: 'nom_complet', label: 'Agent', sortable: true },
  { key: 'matricule', label: 'Matricule', sortable: true },
  { key: 'arrivee', label: 'Arrivée', sortable: true },
  { key: 'depart', label: 'Départ', sortable: true },
  { key: 'statut', label: 'Statut', sortable: true, format: (val) => <Badge color={val === 'present' ? 'green' : 'red'}>{val}</Badge> }
];
```

---

### 3.2 SecretaireAgents.jsx

**Route** : `/secretaire/agents`

```javascript
export default function SecretaireAgents() {
  const [agents, setAgents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    secretaireApi.getAgents(selectedDate)
      .then(r => {
        setAgents(r.data || []);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erreur agents:', error);
        setLoading(false);
      });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent', sortable: true },
    { key: 'matricule', label: 'Matricule', sortable: true },
    { key: 'arrivee', label: 'Arrivée', sortable: true, format: 'time' },
    { key: 'depart', label: 'Départ', sortable: true, format: 'time' },
    { key: 'statut', label: 'Statut', sortable: true, format: 'badge' }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Agents</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Sélectionner une date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="border rounded px-3 py-2"
        />
      </div>

      {loading && <Loading />}
      {!loading && (
        <DataTable
          columns={columns}
          data={agents}
          onRowClick={(row) => navigate(`/secretaire/agent/${row.matricule}`)}
        />
      )}
    </div>
  );
}
```

---

### 3.3 SecretaireAgentDetail.jsx

**Route** : `/secretaire/agent/:matricule`

```javascript
export default function SecretaireAgentDetail() {
  const { matricule } = useParams();
  const [agent, setAgent] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    secretaireApi.getAgent(matricule)
      .then(r => {
        setAgent(r.data.agent);
        setPointages(r.data.pointages || []);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erreur agent detail:', error);
        setLoading(false);
      });
  }, [matricule]);

  if (loading) return <Loading />;
  if (!agent) return <Error message="Agent non trouvé" />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Détail Agent</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="col-span-1">
          <h3 className="font-semibold mb-4">Informations</h3>
          <div className="space-y-2">
            <p><strong>Nom:</strong> {agent.nom_complet}</p>
            <p><strong>Matricule:</strong> {agent.matricule}</p>
            <p><strong>Poste:</strong> {agent.poste || 'N/A'}</p>
            <p><strong>Département:</strong> {agent.departement || 'N/A'}</p>
          </div>
        </Card>

        <Card className="col-span-2">
          <h3 className="font-semibold mb-4">Pointages</h3>
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left">Date</th>
                <th className="text-left">Arrivée</th>
                <th className="text-left">Départ</th>
                <th className="text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {pointages.slice(0, 10).map(p => (
                <tr key={p.id} className="border-t">
                  <td>{formatDate(p.date)}</td>
                  <td>{p.arrivee || '-'}</td>
                  <td>{p.depart || '-'}</td>
                  <td>{formatMinutesToHours(p.total_heures)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
```

---

### 3.4 SecretaireAbsents.jsx

**Route** : `/secretaire/absents`

```javascript
export default function SecretaireAbsents() {
  const [absents, setAbsents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    secretaireApi.getAbsents(selectedDate)
      .then(r => {
        setAbsents(r.data || []);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erreur absents:', error);
        setLoading(false);
      });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent', sortable: true },
    { key: 'matricule', label: 'Matricule', sortable: true },
    { key: 'statut', label: 'Statut', sortable: true, format: (val) => <Badge color="red">{val}</Badge> }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Absences</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Sélectionner une date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Absents: <strong>{absents.length}</strong>
      </p>

      {loading && <Loading />}
      {!loading && <DataTable columns={columns} data={absents} />}
    </div>
  );
}
```

---

### 3.5 SecretaireRetards.jsx

**Route** : `/secretaire/retards`

```javascript
export default function SecretaireRetards() {
  const [retards, setRetards] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    secretaireApi.getRetards(selectedDate)
      .then(r => {
        setRetards(r.data || []);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erreur retards:', error);
        setLoading(false);
      });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent', sortable: true },
    { key: 'matricule', label: 'Matricule', sortable: true },
    { key: 'arrivee', label: 'Arrivée', sortable: true },
    {
      key: 'duree_retard',
      label: 'Retard',
      sortable: true,
      format: (val) => <Badge color="orange">{val} min</Badge>
    }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Retards</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Sélectionner une date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Retards: <strong>{retards.length}</strong>
      </p>

      {loading && <Loading />}
      {!loading && <DataTable columns={columns} data={retards} />}
    </div>
  );
}
```

---

### 3.6 SecretaireMissions.jsx

**Route** : `/secretaire/missions`

```javascript
export default function SecretaireMissions() {
  const [missions, setMissions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    secretaireApi.getMissions(selectedDate)
      .then(r => {
        setMissions(r.data || []);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erreur missions:', error);
        setLoading(false);
      });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent' },
    { key: 'type', label: 'Type', format: (val) => <Badge color="blue">{val}</Badge> },
    { key: 'libelle', label: 'Libellé' },
    {
      key: 'date_debut',
      label: 'Période',
      format: (val, row) => `${formatDate(val)} → ${formatDate(row.date_fin)}`
    },
    { key: 'lieu', label: 'Lieu' }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Missions/Représentations</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Sélectionner une date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Missions: <strong>{missions.length}</strong>
      </p>

      {loading && <Loading />}
      {!loading && <DataTable columns={columns} data={missions} />}
    </div>
  );
}
```

---

### 3.7 SecretaireJustificatifs.jsx

**Route** : `/secretaire/justificatifs`

```javascript
export default function SecretaireJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [motifs, setMotifs] = useState([]);
  const [activeTab, setActiveTab] = useState('en_attente');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      secretaireApi.getJustificatifs({ statut: activeTab }),
      secretaireApi.getAgents(new Date().toISOString().split('T')[0]),
      secretaireApi.getMotifs()
    ]).then(([j, a, m]) => {
      setJustificatifs(j.data || []);
      setAgents(a.data || []);
      setMotifs(m.data || []);
      setLoading(false);
    }).catch(error => {
      console.error('Erreur justificatifs:', error);
      setLoading(false);
    });
  }, [activeTab]);

  const handleCreateJustificatif = async (formData) => {
    try {
      const response = await secretaireApi.createJustificatif(formData);
      if (response.success) {
        showToast('Justificatif soumis. En attente de validation par le directeur');
        setShowModal(false);
        // Recharger les justificatifs
        secretaireApi.getJustificatifs({ statut: activeTab })
          .then(r => setJustificatifs(r.data || []));
      } else {
        showError(response.message || 'Erreur lors de la soumission');
      }
    } catch (error) {
      showError(error.message);
    }
  };

  const columns = [
    { key: 'agent_nom', label: 'Agent' },
    { key: 'motif_libelle', label: 'Motif' },
    {
      key: 'date_debut',
      label: 'Période',
      format: (val, row) => `${formatDate(val)} → ${formatDate(row.date_fin)}`
    },
    { key: 'statut', label: 'Statut', format: (val) => <Badge color={getStatusColor(val)}>{val}</Badge> },
    {
      key: 'fichier',
      label: 'Pièce jointe',
      format: (val) => val && val.url ? (
        <a href={val.url} target="_blank" rel="noopener noreferrer" className="text-blue-600">
          📎 Voir
        </a>
      ) : <span className="text-gray-400">-</span>
    }
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Justificatifs</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Soumettre un justificatif
        </button>
      </div>

      {/* Tabs pour statuts */}
      <div className="flex gap-4 mb-4 border-b">
        {['en_attente', 'valide', 'rejete'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 ${activeTab === tab ? 'border-b-2 border-blue-600 font-semibold' : ''}`}
          >
            {tab === 'en_attente' ? 'En attente' : tab === 'valide' ? 'Validés' : 'Rejetés'}
            ({justificatifs.filter(j => j.statut === tab).length})
          </button>
        ))}
      </div>

      {loading && <Loading />}
      {!loading && <DataTable columns={columns} data={justificatifs} />}

      {showModal && (
        <JustificatifForm
          agents={agents}
          motifs={motifs}
          onSubmit={handleCreateJustificatif}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function getStatusColor(statut) {
  const colors = {
    en_attente: 'orange',
    valide: 'green',
    rejete: 'red'
  };
  return colors[statut] || 'gray';
}
```

---

## 4. HOOKS

### useSecretaireAuth.js
```javascript
import { useAuth } from './useAuth';

export function useSecretaireAuth() {
  const { user } = useAuth();

  if (user?.role !== 'secretaire') {
    throw new Error('Accès non autorisé');
  }

  return user;
}
```

### useSecretaireStats.js
```javascript
import { useState, useEffect } from 'react';
import { secretaireApi } from '../services/secretaireApi';

export function useSecretaireStats(period = 'jour', params = {}) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    secretaireApi.getStats({ periode: period, ...params })
      .then(r => {
        if (r.success) {
          setStats(r.data);
        } else {
          setError(r.message);
        }
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [period, params]);

  return { stats, loading, error };
}
```

---

## 5. COMPOSANTS

### DataTable.jsx
```javascript
import { useState, useMemo } from 'react';

export function DataTable({ columns, data, onRowClick, emptyMessage = 'Aucune donnée' }) {
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortBy || !data) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [data, sortBy, sortOrder]);

  if (!data || data.length === 0) {
    return <p className="text-gray-500 text-center py-8">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            {columns.map(col => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={`text-left px-4 py-3 font-semibold ${col.sortable ? 'cursor-pointer hover:bg-gray-200' : ''}`}
              >
                {col.label}
                {sortBy === col.key && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, idx) => (
            <tr
              key={idx}
              onClick={() => onRowClick?.(row)}
              className="border-t hover:bg-gray-50 cursor-pointer"
            >
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3">
                  {col.format ? col.format(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### StatCard.jsx
```javascript
export function StatCard({ label, value, color = '#49655a' }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow" style={{ borderLeft: `4px solid ${color}` }}>
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
```

### Badge.jsx
```javascript
export function Badge({ children, color = 'gray' }) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    orange: 'bg-orange-100 text-orange-800',
    blue: 'bg-blue-100 text-blue-800',
    gray: 'bg-gray-100 text-gray-800'
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colorClasses[color]}`}>
      {children}
    </span>
  );
}
```

### Modal.jsx
```javascript
export function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
```

### Card.jsx
```javascript
export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      {children}
    </div>
  );
}
```

---

## 6. FORMULAIRES

### JustificatifForm.jsx

⚠️ **IMPORTANT** : Ce formulaire gère maintenant le **multipart/form-data** pour supporter les uploads de fichiers

```javascript
import { useState } from 'react';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';

export function JustificatifForm({ agents, motifs, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    agent_id: '',
    motif_id: '',
    date_debut: '',
    date_fin: '',
    commentaire: '',
    fichier: null
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [filePreview, setFilePreview] = useState(null);

  const validate = () => {
    const newErrors = {};

    // agent_id (UUID requis)
    if (!formData.agent_id) {
      newErrors.agent_id = 'Agent requis';
    }

    // motif_id (UUID requis)
    if (!formData.motif_id) {
      newErrors.motif_id = 'Motif requis';
    }

    // Dates
    if (!formData.date_debut) {
      newErrors.date_debut = 'Date début requise';
    }
    if (!formData.date_fin) {
      newErrors.date_fin = 'Date fin requise';
    }
    if (formData.date_debut && formData.date_fin && new Date(formData.date_fin) < new Date(formData.date_debut)) {
      newErrors.date_fin = 'Doit être après la date début';
    }

    // Fichier (optionnel, mais si fourni, max 5 Mo)
    if (formData.fichier && formData.fichier.size > 5 * 1024 * 1024) {
      newErrors.fichier = 'Fichier max 5 Mo';
    }

    // Vérifier type de fichier
    if (formData.fichier) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(formData.fichier.type)) {
        newErrors.fichier = 'Format: PDF, JPG, PNG, GIF';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, fichier: file });
      setFilePreview(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      // ✅ Créer FormData pour multipart/form-data
      const fd = new FormData();
      fd.append('agent_id', formData.agent_id);
      fd.append('motif_id', formData.motif_id);
      fd.append('date_debut', formData.date_debut);
      fd.append('date_fin', formData.date_fin);
      fd.append('commentaire', formData.commentaire || '');

      // ✅ Ajouter le fichier si présent
      if (formData.fichier) {
        fd.append('fichier', formData.fichier);
      }

      await onSubmit(fd);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-xl font-bold mb-4">Soumettre un justificatif</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Agent */}
        <div>
          <label className="block text-sm font-medium mb-2">Agent *</label>
          <select
            value={formData.agent_id}
            onChange={(e) => setFormData({ ...formData, agent_id: e.target.value })}
            className={`w-full border rounded px-3 py-2 ${errors.agent_id ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">-- Sélectionner un agent --</option>
            {agents.map(a => (
              <option key={a.id} value={a.id}>
                {a.nom_complet} ({a.matricule})
              </option>
            ))}
          </select>
          {errors.agent_id && <p className="text-red-500 text-sm mt-1">{errors.agent_id}</p>}
        </div>

        {/* Motif */}
        <div>
          <label className="block text-sm font-medium mb-2">Motif *</label>
          <select
            value={formData.motif_id}
            onChange={(e) => setFormData({ ...formData, motif_id: e.target.value })}
            className={`w-full border rounded px-3 py-2 ${errors.motif_id ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">-- Sélectionner un motif --</option>
            {motifs.map(m => (
              <option key={m.id} value={m.id}>
                {m.libelle}
              </option>
            ))}
          </select>
          {errors.motif_id && <p className="text-red-500 text-sm mt-1">{errors.motif_id}</p>}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date début *</label>
            <input
              type="date"
              value={formData.date_debut}
              onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })}
              className={`w-full border rounded px-3 py-2 ${errors.date_debut ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.date_debut && <p className="text-red-500 text-sm mt-1">{errors.date_debut}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Date fin *</label>
            <input
              type="date"
              value={formData.date_fin}
              onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
              className={`w-full border rounded px-3 py-2 ${errors.date_fin ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.date_fin && <p className="text-red-500 text-sm mt-1">{errors.date_fin}</p>}
          </div>
        </div>

        {/* Commentaire */}
        <div>
          <label className="block text-sm font-medium mb-2">Commentaire</label>
          <textarea
            value={formData.commentaire}
            onChange={(e) => setFormData({ ...formData, commentaire: e.target.value })}
            rows={3}
            className="w-full border border-gray-300 rounded px-3 py-2"
            placeholder="Informations supplémentaires..."
          />
        </div>

        {/* Fichier - ✅ MULTIPART SUPPORT */}
        <div>
          <label className="block text-sm font-medium mb-2">Pièce jointe</label>
          <div className="border-2 border-dashed border-gray-300 rounded p-4">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.gif"
              onChange={handleFileChange}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-2">
              📄 Formats: PDF, JPG, PNG, GIF | Max 5 Mo
            </p>
            {filePreview && (
              <p className="text-sm text-green-600 mt-2">
                ✓ {filePreview}
              </p>
            )}
          </div>
          {errors.fichier && <p className="text-red-500 text-sm mt-1">{errors.fichier}</p>}
        </div>

        {/* Boutons */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            disabled={submitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            disabled={submitting}
          >
            {submitting ? 'Soumission...' : 'Soumettre'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
```

---

## POINTS CLÉS - DIFFÉRENCES PAR RAPPORT À DIRECTEUR

### 1. **Pas de page Mission Creation**
- Secrétaire ne crée pas de missions
- Page Missions est en **lecture seule**
- Bouton "+ Nouvelle déclaration" absent du dashboard

### 2. **Justificatifs avec Upload Fichier ✅**
- Post endpoint supporte maintenant **multipart/form-data**
- Accepte agent_id (UUID) au lieu de matricule_agent
- Fichier optionnel (PDF, JPG, PNG, GIF, max 5 Mo)
- URL du fichier retournée dans la réponse

### 3. **Stats avec Absents Calculés ✅**
- Absents plus calculé correctement (au lieu de hardcodé à 0)
- Basé sur agents sans pointage_1 pour la période

### 4. **Pas de Validation de Justificatifs**
- Secrétaire voit le statut (en_attente, valide, rejeté)
- Pas de boutons "Valider" ou "Rejeter"
- Pas d'actions supplémentaires après soumission

---

## CHECKLIST

```
✅ Route protection (rôle secrétaire)
✅ API service configuré (9 endpoints)
✅ 7 pages implémentées
✅ Hooks utilitaires
✅ Composants réutilisables
✅ Formulaires validés
✅ Upload fichiers multipart/form-data ✨
✅ Gestion erreurs
✅ Loading states
✅ Notifications toast
✅ Stats avec absents calculés ✨
✅ Support fichiers (PDF, JPG, PNG, GIF, max 5 Mo) ✨
```

---

## 🚀 PROCHAINES ÉTAPES

1. ✅ API Secrétaire corrigée et 100% conforme
2. 🔄 Implémenter pages Secrétaire (suivre SECRETAIRE.md)
3. 🔄 Tester intégration avec API
4. ✅ Production

---

**Document finalisé le** 08 février 2026
**API Status** : ✅ ONLINE (100% conforme)
**Conformité** : 100% ✅
