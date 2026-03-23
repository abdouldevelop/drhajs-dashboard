# 🎯 MODULE DIRECTEUR - GUIDE IMPLÉMENTATION FRONTEND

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
- **Rôle** : Directeur
- **Périmètre** : Sa direction uniquement
- **Pages** : 7
- **Endpoints API** : 12 (100% implémentés)
- **Status API** : ✅ CONFORME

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
const DIRECTEUR_ROUTES = {
  DASHBOARD: '/directeur',
  AGENTS: '/directeur/agents',
  AGENT_DETAIL: '/directeur/agent/:matricule',
  ABSENTS: '/directeur/absents',
  RETARDS: '/directeur/retards',
  MISSIONS: '/directeur/missions',
  JUSTIFICATIFS: '/directeur/justificatifs'
};
```

---

## 2. API SERVICE

### Configuration
```javascript
// src/services/directeurApi.js

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const directeurApi = {
  // STATS
  getStats: (params = {}) =>
    fetch(`${API_BASE}/api/directeur/stats`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
      params
    }).then(r => r.json()),

  // AGENTS
  getAgents: (date) =>
    fetch(`${API_BASE}/api/directeur/agents?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  getAgent: (matricule) =>
    fetch(`${API_BASE}/api/directeur/agent/${matricule}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  // ABSENTS
  getAbsents: (date) =>
    fetch(`${API_BASE}/api/directeur/absents?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  // RETARDS
  getRetards: (date) =>
    fetch(`${API_BASE}/api/directeur/retards?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  // MISSIONS
  getMissions: (date) =>
    fetch(`${API_BASE}/api/directeur/missions?date=${date}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  createMission: (formData) =>
    fetch(`${API_BASE}/api/directeur/missions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${getToken()}` },
      body: formData
    }).then(r => r.json()),

  // JUSTIFICATIFS
  getJustificatifs: (params = {}) =>
    fetch(`${API_BASE}/api/directeur/justificatifs`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
      params
    }).then(r => r.json()),

  createJustificatif: (formData) =>
    fetch(`${API_BASE}/api/directeur/justificatifs`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${getToken()}` },
      body: formData
    }).then(r => r.json()),

  validerJustificatif: (id) =>
    fetch(`${API_BASE}/api/directeur/justificatifs/${id}/valider`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json()),

  rejeterJustificatif: (id, motif) =>
    fetch(`${API_BASE}/api/directeur/justificatifs/${id}/rejeter`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ motif })
    }).then(r => r.json()),

  // MOTIFS
  getMotifs: () =>
    fetch(`${API_BASE}/api/directeur/motifs`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => r.json())
};
```

---

## 3. PAGES

### 3.1 DirecteurDashboard.jsx

**Route** : `/directeur`

**Layout**
```
┌─────────────────────────────────────────┐
│ Ma Direction                            │
│ DRH (Code: DRH)                         │
├─────────────────────────────────────────┤
│ [6 Stat Cards]                          │
│ [4 Action Buttons]                      │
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
    absents: number,
    retards: number,
    moyenne_heures: number,
    total_heures: number
  },
  agents: [{ matricule, nom_complet, arrivee, depart, statut }]
}
```

**Exemple implémentation**
```javascript
export default function DirecteurDashboard() {
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([
      directeurApi.getStats({ date: today }),
      directeurApi.getAgents(today)
    ]).then(([s, a]) => {
      setStats(s.data);
      setAgents(a.data.slice(0, 10));
      setLoading(false);
    });
  }, []);

  if (loading) return <Loading />;

  const statCards = [
    { label: 'Effectif', value: stats.total_agents, color: '#49655a' },
    { label: 'Présents', value: stats.presents, color: '#10B981' },
    { label: 'Absents', value: stats.absents, color: '#EF4444' },
    { label: 'Retards', value: stats.retards, color: '#F97316' },
    { label: 'Moy heures', value: `${(stats.moyenne_heures / 60).toFixed(1)}h`, color: '#2196F3' },
    { label: 'Tot heures', value: `${(stats.total_heures / 60).toFixed(0)}h`, color: '#9C27B0' }
  ];

  return (
    <div>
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

      {/* 4 Action Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <ActionButton to="/directeur/agents" label="Agents" />
        <ActionButton to="/directeur/absents" label="Absences" />
        <ActionButton to="/directeur/retards" label="Retards" />
        <ActionButton to="/directeur/justificatifs" label="Justificatifs" />
      </div>

      {/* Table */}
      <DataTable columns={COLUMNS} data={agents} onRowClick={handleRowClick} />
    </div>
  );
}
```

---

### 3.2 DirecteurAgents.jsx

**Route** : `/directeur/agents`

**Colonnes**
```javascript
const COLUMNS = [
  { key: 'nom_complet', label: 'Agent', sortable: true },
  { key: 'matricule', label: 'Matricule', sortable: true },
  { key: 'arrivee', label: 'Arrivée', sortable: true, format: 'time' },
  { key: 'depart', label: 'Départ', sortable: true, format: 'time' },
  { key: 'statut', label: 'Statut', sortable: true, format: 'badge' }
];
```

**Implémentation**
```javascript
export default function DirecteurAgents() {
  const [agents, setAgents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    directeurApi.getAgents(selectedDate).then(r => {
      setAgents(r.data || []);
    });
  }, [selectedDate]);

  return (
    <div>
      <h1>Agents</h1>
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        max={new Date().toISOString().split('T')[0]}
      />
      <DataTable
        columns={COLUMNS}
        data={agents}
        onRowClick={(row) => navigate(`/directeur/agent/${row.matricule}`)}
      />
    </div>
  );
}
```

---

### 3.3 DirecteurAgentDetail.jsx

**Route** : `/directeur/agent/:matricule`

**Implémentation**
```javascript
export default function DirecteurAgentDetail() {
  const { matricule } = useParams();
  const [agent, setAgent] = useState(null);
  const [pointages, setPointages] = useState([]);

  useEffect(() => {
    directeurApi.getAgent(matricule).then(r => {
      setAgent(r.data.agent);
      setPointages(r.data.pointages || []);
    });
  }, [matricule]);

  if (!agent) return <Loading />;

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Info Card */}
      <Card>
        <h3>Informations</h3>
        <p><strong>Nom:</strong> {agent.nom_complet}</p>
        <p><strong>Matricule:</strong> {agent.matricule}</p>
      </Card>

      {/* Pointages Table */}
      <div className="col-span-2">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Arrivée</th>
              <th>Départ</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {pointages.map(p => (
              <tr key={p.id}>
                <td>{formatDate(p.date)}</td>
                <td>{p.arrivee}</td>
                <td>{p.depart}</td>
                <td>{formatTime(p.total_heures)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

---

### 3.4 DirecteurAbsents.jsx

**Route** : `/directeur/absents`

```javascript
export default function DirecteurAbsents() {
  const [absents, setAbsents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    directeurApi.getAbsents(selectedDate).then(r => {
      setAbsents(r.data || []);
    });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent', sortable: true },
    { key: 'matricule', label: 'Matricule', sortable: true },
    { key: 'statut', label: 'Statut', sortable: true, format: 'badge' }
  ];

  return (
    <div>
      <h1>Absences</h1>
      <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
      <DataTable columns={columns} data={absents} />
    </div>
  );
}
```

---

### 3.5 DirecteurRetards.jsx

**Route** : `/directeur/retards`

```javascript
export default function DirecteurRetards() {
  const [retards, setRetards] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    directeurApi.getRetards(selectedDate).then(r => {
      setRetards(r.data || []);
    });
  }, [selectedDate]);

  const columns = [
    { key: 'nom_complet', label: 'Agent', sortable: true },
    { key: 'matricule', label: 'Matricule', sortable: true },
    { key: 'arrivee', label: 'Arrivée', sortable: true },
    {
      key: 'duree_retard',
      label: 'Durée',
      sortable: true,
      format: (val) => <Badge color="orange">{val} min</Badge>
    }
  ];

  return (
    <div>
      <h1>Retards</h1>
      <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
      <DataTable columns={columns} data={retards} />
    </div>
  );
}
```

---

### 3.6 DirecteurMissions.jsx

**Route** : `/directeur/missions`

```javascript
export default function DirecteurMissions() {
  const [missions, setMissions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [missionType, setMissionType] = useState('mission');

  useEffect(() => {
    directeurApi.getMissions(selectedDate).then(r => {
      setMissions(r.data || []);
    });
  }, [selectedDate]);

  const handleCreateMission = async (formData) => {
    try {
      const response = await directeurApi.createMission(formData);
      if (response.success) {
        showToast('Mission créée');
        setShowModal(false);
        // Reload missions
        directeurApi.getMissions(selectedDate).then(r => setMissions(r.data || []));
      }
    } catch (error) {
      showError(error.message);
    }
  };

  const columns = [
    { key: 'nom_complet', label: 'Agent' },
    { key: 'type', label: 'Type', format: (val) => <Badge>{val}</Badge> },
    { key: 'libelle', label: 'Libellé' },
    {
      key: 'date_debut',
      label: 'Période',
      format: (val, row) => `${formatDate(val)} - ${formatDate(row.date_fin)}`
    },
    { key: 'lieu', label: 'Lieu' }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1>Missions/Représentations</h1>
        <button onClick={() => setShowModal(true)}>+ Nouvelle déclaration</button>
      </div>

      <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
      <DataTable columns={columns} data={missions} />

      {showModal && (
        <MissionForm
          type={missionType}
          onTypeChange={setMissionType}
          onSubmit={handleCreateMission}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
```

---

### 3.7 DirecteurJustificatifs.jsx

**Route** : `/directeur/justificatifs`

```javascript
export default function DirecteurJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [motifs, setMotifs] = useState([]);
  const [activeTab, setActiveTab] = useState('en_attente');
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedJustif, setSelectedJustif] = useState(null);

  useEffect(() => {
    Promise.all([
      directeurApi.getJustificatifs({ statut: activeTab }),
      directeurApi.getAgents(new Date().toISOString().split('T')[0]),
      directeurApi.getMotifs()
    ]).then(([j, a, m]) => {
      setJustificatifs(j.data || []);
      setAgents(a.data || []);
      setMotifs(m.data || []);
    });
  }, [activeTab]);

  const handleValider = async (id) => {
    try {
      await directeurApi.validerJustificatif(id);
      showToast('Validé');
      // Reload
      directeurApi.getJustificatifs({ statut: activeTab }).then(r => {
        setJustificatifs(r.data || []);
      });
    } catch (error) {
      showError(error.message);
    }
  };

  const handleRejeter = async (motif) => {
    try {
      await directeurApi.rejeterJustificatif(selectedJustif.id, motif);
      showToast('Rejeté');
      setShowRejectModal(false);
      // Reload
      directeurApi.getJustificatifs({ statut: activeTab }).then(r => {
        setJustificatifs(r.data || []);
      });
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
    ...(activeTab === 'en_attente' ? [{
      key: 'actions',
      label: 'Actions',
      format: (_, row) => (
        <div>
          <button onClick={() => handleValider(row.id)}>✓ Valider</button>
          <button onClick={() => {
            setSelectedJustif(row);
            setShowRejectModal(true);
          }}>✗ Rejeter</button>
        </div>
      )
    }] : [])
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1>Justificatifs</h1>
        <button onClick={() => setShowModal(true)}>+ Soumettre</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-4">
        <Tab active={activeTab === 'en_attente'} onClick={() => setActiveTab('en_attente')}>
          En attente ({justificatifs.filter(j => j.statut === 'en_attente').length})
        </Tab>
        <Tab active={activeTab === 'valide'} onClick={() => setActiveTab('valide')}>
          Validé ({justificatifs.filter(j => j.statut === 'valide').length})
        </Tab>
        <Tab active={activeTab === 'rejete'} onClick={() => setActiveTab('rejete')}>
          Rejeté ({justificatifs.filter(j => j.statut === 'rejete').length})
        </Tab>
      </div>

      <DataTable columns={columns} data={justificatifs} />

      {showModal && (
        <JustificatifForm
          agents={agents}
          motifs={motifs}
          onSubmit={async (data) => {
            const formData = new FormData();
            formData.append('agent_id', data.agent_id);
            formData.append('motif_id', data.motif_id);
            formData.append('date_debut', data.date_debut);
            formData.append('date_fin', data.date_fin);
            formData.append('commentaire', data.commentaire || '');
            if (data.fichier) formData.append('fichier', data.fichier);

            try {
              const r = await directeurApi.createJustificatif(formData);
              if (r.success) {
                showToast(r.message);
                setShowModal(false);
                directeurApi.getJustificatifs({ statut: activeTab }).then(j => {
                  setJustificatifs(j.data || []);
                });
              }
            } catch (error) {
              showError(error.message);
            }
          }}
          onClose={() => setShowModal(false)}
        />
      )}

      {showRejectModal && (
        <RejectModal
          onSubmit={handleRejeter}
          onClose={() => setShowRejectModal(false)}
        />
      )}
    </div>
  );
}
```

---

## 4. HOOKS

### useDirecteurAuth.js
```javascript
export function useDirecteurAuth() {
  const { user } = useAuth();

  // Vérifier que l'utilisateur est directeur
  if (user?.role !== 'directeur') {
    throw new Error('Accès non autorisé');
  }

  return user;
}
```

### useDirecteurStats.js
```javascript
export function useDirecteurStats(date) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    directeurApi.getStats({ date })
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, [date]);

  return { stats, loading };
}
```

---

## 5. COMPOSANTS

### DataTable.jsx
```javascript
export function DataTable({ columns, data, onRowClick, actions }) {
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
    if (!sortBy) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [data, sortBy, sortOrder]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => (
            <th key={col.key} onClick={() => col.sortable && handleSort(col.key)}>
              {col.label}
              {sortBy === col.key && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedData.map((row, idx) => (
          <tr key={idx} onClick={() => onRowClick?.(row)} className="cursor-pointer hover:bg-gray-100">
            {columns.map(col => (
              <td key={col.key}>
                {col.format ? col.format(row[col.key], row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### StatCard.jsx
```javascript
export function StatCard({ label, value, color }) {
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
  const colors = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    orange: 'bg-orange-100 text-orange-800',
    blue: 'bg-blue-100 text-blue-800',
    gray: 'bg-gray-100 text-gray-800'
  };

  return <span className={`px-3 py-1 rounded-full text-sm ${colors[color]}`}>{children}</span>;
}
```

---

## 6. FORMULAIRES

### JustificatifForm.jsx
```javascript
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

  const validate = () => {
    const newErrors = {};
    if (!formData.agent_id) newErrors.agent_id = 'Requis';
    if (!formData.motif_id) newErrors.motif_id = 'Requis';
    if (!formData.date_debut) newErrors.date_debut = 'Requis';
    if (!formData.date_fin) newErrors.date_fin = 'Requis';
    if (new Date(formData.date_fin) < new Date(formData.date_debut)) {
      newErrors.date_fin = 'Doit être après date début';
    }
    if (formData.fichier && formData.fichier.size > 5 * 1024 * 1024) {
      newErrors.fichier = 'Max 5 Mo';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2>Soumettre un justificatif</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Agent *</label>
          <select
            value={formData.agent_id}
            onChange={(e) => setFormData({ ...formData, agent_id: e.target.value })}
          >
            <option value="">Sélectionner</option>
            {agents.map(a => (
              <option key={a.id} value={a.id}>{a.nom_complet} ({a.matricule})</option>
            ))}
          </select>
          {errors.agent_id && <p className="text-red-500">{errors.agent_id}</p>}
        </div>

        <div>
          <label>Motif *</label>
          <select
            value={formData.motif_id}
            onChange={(e) => setFormData({ ...formData, motif_id: e.target.value })}
          >
            <option value="">Sélectionner</option>
            {motifs.map(m => (
              <option key={m.id} value={m.id}>{m.libelle}</option>
            ))}
          </select>
          {errors.motif_id && <p className="text-red-500">{errors.motif_id}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label>Date début *</label>
            <input
              type="date"
              value={formData.date_debut}
              onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })}
            />
            {errors.date_debut && <p className="text-red-500">{errors.date_debut}</p>}
          </div>
          <div>
            <label>Date fin *</label>
            <input
              type="date"
              value={formData.date_fin}
              onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
            />
            {errors.date_fin && <p className="text-red-500">{errors.date_fin}</p>}
          </div>
        </div>

        <div>
          <label>Commentaire</label>
          <textarea
            value={formData.commentaire}
            onChange={(e) => setFormData({ ...formData, commentaire: e.target.value })}
            rows={3}
          />
        </div>

        <div>
          <label>Pièce jointe</label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setFormData({ ...formData, fichier: e.target.files[0] })}
          />
          <p className="text-xs text-gray-500">PDF, JPG, PNG (max 5 Mo)</p>
          {errors.fichier && <p className="text-red-500">{errors.fichier}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn-primary">Soumettre</button>
        </div>
      </form>
    </Modal>
  );
}
```

### MissionForm.jsx
```javascript
export function MissionForm({ type, onTypeChange, onSubmit, onClose }) {
  const [agents, setAgents] = useState([]);
  const [formData, setFormData] = useState({
    agent_id: '',
    type: type,
    libelle: '',
    nom_activite: '',
    date_debut: '',
    date_fin: '',
    heure_debut: '',
    heure_fin: '',
    lieu: '',
    fichier: null
  });

  useEffect(() => {
    directeurApi.getAgents(new Date().toISOString().split('T')[0])
      .then(r => setAgents(r.data || []));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formDataObj = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key]) formDataObj.append(key, formData[key]);
    });
    onSubmit(formDataObj);
  };

  return (
    <Modal onClose={onClose}>
      <h2>Nouvelle déclaration</h2>
      <form onSubmit={handleSubmit}>
        {/* Type selector */}
        <div className="flex gap-4 mb-4">
          <button
            type="button"
            onClick={() => {
              onTypeChange('mission');
              setFormData({ ...formData, type: 'mission' });
            }}
            className={type === 'mission' ? 'btn-active' : ''}
          >
            Mission
          </button>
          <button
            type="button"
            onClick={() => {
              onTypeChange('representation');
              setFormData({ ...formData, type: 'representation' });
            }}
            className={type === 'representation' ? 'btn-active' : ''}
          >
            Représentation
          </button>
        </div>

        {/* Common fields */}
        <select value={formData.agent_id} onChange={(e) => setFormData({ ...formData, agent_id: e.target.value })} required>
          <option value="">Sélectionner agent</option>
          {agents.map(a => (
            <option key={a.id} value={a.id}>{a.nom_complet}</option>
          ))}
        </select>

        <input type="date" value={formData.date_debut} onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })} required />
        <input type="date" value={formData.date_fin} onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })} required />

        {/* Mission-specific */}
        {type === 'mission' && (
          <>
            <input
              placeholder="Libellé de la mission"
              value={formData.libelle}
              onChange={(e) => setFormData({ ...formData, libelle: e.target.value })}
              required
            />
            <input
              placeholder="Lieu"
              value={formData.lieu}
              onChange={(e) => setFormData({ ...formData, lieu: e.target.value })}
            />
          </>
        )}

        {/* Representation-specific */}
        {type === 'representation' && (
          <>
            <input
              placeholder="Nom de l'activité"
              value={formData.nom_activite}
              onChange={(e) => setFormData({ ...formData, nom_activite: e.target.value })}
              required
            />
            <input
              type="time"
              value={formData.heure_debut}
              onChange={(e) => setFormData({ ...formData, heure_debut: e.target.value })}
              required
            />
            <input
              type="time"
              value={formData.heure_fin}
              onChange={(e) => setFormData({ ...formData, heure_fin: e.target.value })}
              required
            />
            <input
              type="file"
              onChange={(e) => setFormData({ ...formData, fichier: e.target.files[0] })}
            />
          </>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose}>Annuler</button>
          <button type="submit">Créer</button>
        </div>
      </form>
    </Modal>
  );
}
```

---

## CHECKLIST

```
✅ Route protection (rôle directeur)
✅ API service configuré
✅ 7 pages implémentées
✅ Hooks utilitaires
✅ Composants réutilisables
✅ Formulaires validés
✅ Upload fichiers multipart
✅ Gestion erreurs
✅ Loading states
✅ Notifications toast
```

---

**Prêt pour implémentation** ✅