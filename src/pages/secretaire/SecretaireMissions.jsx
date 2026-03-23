/**
 * Page Secrétaire - Gestion des missions et représentations
 * Affiche la liste des agents avec possibilité de les mettre en mission ou représentation
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { secretaireApi } from '../../services/api';

// Formater une date ISO en DD/MM/YYYY
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export default function SecretaireMissions() {
  const [agents, setAgents] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('all'); // all, en_mission, en_representation

  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    type: 'mission',
    libelle: '',
    lieu: '',
    date_debut: today,
    date_fin: today,
    heure_debut: '08:00',
    heure_fin: '17:00',
    nom_activite: '',
    fichier: null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [agentsRes, missionsRes] = await Promise.all([
        secretaireApi.getAgents(),
        secretaireApi.getMissions('all')
      ]);
      setAgents(agentsRes.data || []);
      setMissions(missionsRes.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Pour l'onglet "Tous" : enrichir les agents avec le compteur (dédupliqués par matricule)
  const agentsWithCounts = useMemo(() => {
    // Dédupliquer les agents par matricule
    const uniqueAgents = agents.reduce((acc, agent) => {
      if (!acc.find(a => a.matricule === agent.matricule)) {
        acc.push(agent);
      }
      return acc;
    }, []);

    return uniqueAgents.map(agent => {
      const agentMissions = missions.filter(m =>
        m.matricule === agent.matricule || m.agent_id === agent.id
      );
      return {
        ...agent,
        missions_count: agentMissions.filter(m => m.type === 'mission').length,
        representations_count: agentMissions.filter(m => m.type === 'representation').length
      };
    });
  }, [agents, missions]);

  // Pour l'onglet "En mission" : une ligne par mission EN COURS aujourd'hui
  const missionsData = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return missions
      .filter(m => {
        if (m.type !== 'mission') return false;
        // Vérifier si la mission est en cours aujourd'hui
        const dateDebut = m.date_debut?.split('T')[0] || m.date_debut;
        const dateFin = m.date_fin?.split('T')[0] || m.date_fin;
        return dateDebut <= today && dateFin >= today;
      })
      .map(m => {
        const agent = agents.find(a => a.matricule === m.matricule || a.id === m.agent_id);
        return {
          ...m,
          agent_nom_complet: agent?.nom_complet || m.nom_complet || `${agent?.nom || ''} ${agent?.prenom || ''}`.trim(),
          agent_matricule: agent?.matricule || m.matricule
        };
      });
  }, [missions, agents]);

  // Pour l'onglet "En représentation" : une ligne par représentation EN COURS aujourd'hui
  const representationsData = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return missions
      .filter(m => {
        if (m.type !== 'representation') return false;
        // Vérifier si la représentation est en cours aujourd'hui
        const dateDebut = m.date_debut?.split('T')[0] || m.date_debut;
        const dateFin = m.date_fin?.split('T')[0] || m.date_fin;
        return dateDebut <= today && dateFin >= today;
      })
      .map(m => {
        const agent = agents.find(a => a.matricule === m.matricule || a.id === m.agent_id);
        return {
          ...m,
          agent_nom_complet: agent?.nom_complet || m.nom_complet || `${agent?.nom || ''} ${agent?.prenom || ''}`.trim(),
          agent_matricule: agent?.matricule || m.matricule
        };
      });
  }, [missions, agents]);

  // Compter par type
  const counts = useMemo(() => ({
    all: agentsWithCounts.length,
    en_mission: missionsData.length,
    en_representation: representationsData.length
  }), [agentsWithCounts, missionsData, representationsData]);

  const openForm = (agent) => {
    setSelectedAgent(agent);
    setFormData({
      type: 'mission',
      libelle: '',
      lieu: '',
      date_debut: today,
      date_fin: today,
      heure_debut: '08:00',
      heure_fin: '17:00',
      nom_activite: '',
      fichier: null
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setSelectedAgent(null);
    setFormData({
      type: 'mission',
      libelle: '',
      lieu: '',
      date_debut: today,
      date_fin: today,
      heure_debut: '08:00',
      heure_fin: '17:00',
      nom_activite: '',
      fichier: null
    });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAgent) return;

    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('type', formData.type);
      data.append('agent_id', selectedAgent.id || selectedAgent.matricule);
      data.append('date_debut', formData.date_debut);
      data.append('date_fin', formData.date_fin);

      if (formData.type === 'mission') {
        data.append('libelle', formData.libelle);
        data.append('lieu', formData.lieu);
      } else {
        data.append('nom_activite', formData.nom_activite);
        data.append('heure_debut', formData.heure_debut);
        data.append('heure_fin', formData.heure_fin);
        data.append('lieu', formData.lieu || '');
        if (formData.fichier) {
          data.append('fichier', formData.fichier);
        }
      }

      await secretaireApi.createMission(data);
      setError(null);
      resetForm();
      loadData();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors de la création';
      setError(errorMessage);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Colonnes pour l'onglet "Tous" (liste des agents)
  const columnsAll = [
    {
      key: 'nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div
          className="cursor-pointer hover:text-blue-600"
          onClick={() => navigate(`/secretaire/agents/${row.matricule}`)}
        >
          <span className="font-medium">{row.nom_complet || `${row.nom} ${row.prenom}`}</span>
          <div className="text-xs text-gray-500">{row.matricule}</div>
        </div>
      )
    },
    {
      key: 'missions_count',
      header: 'Missions',
      align: 'center',
      sortable: true,
      render: (row) => (
        row.missions_count > 0 ? (
          <span
            className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 cursor-pointer hover:bg-blue-200"
            onClick={() => navigate(`/secretaire/agents/${row.matricule}`)}
          >
            {row.missions_count}
          </span>
        ) : (
          <span className="text-gray-400">0</span>
        )
      )
    },
    {
      key: 'representations_count',
      header: 'Représentations',
      align: 'center',
      sortable: true,
      render: (row) => (
        row.representations_count > 0 ? (
          <span
            className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 cursor-pointer hover:bg-purple-200"
            onClick={() => navigate(`/secretaire/agents/${row.matricule}`)}
          >
            {row.representations_count}
          </span>
        ) : (
          <span className="text-gray-400">0</span>
        )
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); openForm(row); }}
          className="text-sm px-3 py-1.5 rounded-lg font-medium transition-colors text-white hover:opacity-90"
          style={{ backgroundColor: '#f39323' }}
        >
          Assigner
        </button>
      )
    }
  ];

  // Colonnes pour l'onglet "En mission"
  const columnsMissions = [
    {
      key: 'agent_nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div
          className="cursor-pointer hover:text-blue-600"
          onClick={() => navigate(`/secretaire/agents/${row.agent_matricule || row.matricule}`)}
        >
          <span className="font-medium">{row.agent_nom_complet || row.nom_complet}</span>
          <div className="text-xs text-gray-500">{row.agent_matricule || row.matricule}</div>
        </div>
      )
    },
    {
      key: 'objet',
      header: 'Libellé',
      sortable: true,
      render: (row) => (
        <span className="font-medium">{row.objet || row.libelle || '-'}</span>
      )
    },
    {
      key: 'lieu',
      header: 'Lieu',
      sortable: true,
      render: (row) => (
        <span className="text-gray-600">{row.lieu || '-'}</span>
      )
    },
    {
      key: 'date_debut',
      header: 'Période',
      align: 'center',
      sortable: true,
      render: (row) => (
        <div className="text-sm">
          <div>{formatDisplayDate(row.date_debut)} - {formatDisplayDate(row.date_fin)}</div>
        </div>
      )
    }
  ];

  // Colonnes pour l'onglet "En représentation"
  const columnsRepresentations = [
    {
      key: 'agent_nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div
          className="cursor-pointer hover:text-blue-600"
          onClick={() => navigate(`/secretaire/agents/${row.agent_matricule || row.matricule}`)}
        >
          <span className="font-medium">{row.agent_nom_complet || row.nom_complet}</span>
          <div className="text-xs text-gray-500">{row.agent_matricule || row.matricule}</div>
        </div>
      )
    },
    {
      key: 'nom_activite',
      header: 'Activité',
      sortable: true,
      render: (row) => (
        <span className="font-medium">{row.nom_activite || row.objet || '-'}</span>
      )
    },
    {
      key: 'date_debut',
      header: 'Période',
      align: 'center',
      sortable: true,
      render: (row) => (
        <div className="text-sm">
          <div>{formatDisplayDate(row.date_debut)} - {formatDisplayDate(row.date_fin)}</div>
        </div>
      )
    },
    {
      key: 'heure_debut',
      header: 'Horaires',
      align: 'center',
      sortable: true,
      render: (row) => (
        <div className="text-sm">
          {row.heure_debut && row.heure_fin ? (
            <span>{row.heure_debut} - {row.heure_fin}</span>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </div>
      )
    }
  ];

  // Sélectionner les données et colonnes selon le filtre
  const getTableConfig = () => {
    switch (filter) {
      case 'en_mission':
        return {
          data: missionsData,
          columns: columnsMissions,
          searchableFields: ['agent_nom_complet', 'nom_complet', 'agent_matricule', 'matricule', 'objet', 'libelle', 'lieu']
        };
      case 'en_representation':
        return {
          data: representationsData,
          columns: columnsRepresentations,
          searchableFields: ['agent_nom_complet', 'nom_complet', 'agent_matricule', 'matricule', 'nom_activite', 'objet']
        };
      default:
        return {
          data: agentsWithCounts,
          columns: columnsAll,
          searchableFields: ['nom_complet', 'nom', 'prenom', 'matricule']
        };
    }
  };

  const tableConfig = getTableConfig();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Missions & Représentations
            </h1>
            <p className="text-gray-500 mt-1">
              {filter === 'all' && `${counts.all} agent(s)`}
              {filter === 'en_mission' && `${counts.en_mission} mission(s)`}
              {filter === 'en_representation' && `${counts.en_representation} représentation(s)`}
            </p>
          </div>
        </div>

        {/* Filtres par type */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={{ backgroundColor: filter === 'all' ? '#49655a' : undefined }}
          >
            Tous les agents ({counts.all})
          </button>
          <button
            onClick={() => setFilter('en_mission')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'en_mission'
                ? 'text-white bg-blue-600'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            En mission ({counts.en_mission})
          </button>
          <button
            onClick={() => setFilter('en_representation')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'en_representation'
                ? 'text-white bg-purple-600'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            En représentation ({counts.en_representation})
          </button>
        </div>

        {/* Modal Formulaire */}
        {showForm && selectedAgent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-2" style={{ color: '#49655a' }}>
                Assigner une mission
              </h2>
              <p className="text-gray-600 mb-4">
                Agent : <span className="font-medium">{selectedAgent.nom_complet || `${selectedAgent.nom} ${selectedAgent.prenom}`}</span>
                <span className="text-gray-400 ml-2">({selectedAgent.matricule})</span>
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'mission' })}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        formData.type === 'mission'
                          ? 'text-white border-transparent'
                          : 'text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                      style={{ backgroundColor: formData.type === 'mission' ? '#49655a' : undefined }}
                    >
                      Mission
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'representation' })}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        formData.type === 'representation'
                          ? 'text-white border-transparent'
                          : 'text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                      style={{ backgroundColor: formData.type === 'representation' ? '#49655a' : undefined }}
                    >
                      Représentation
                    </button>
                  </div>
                </div>

                {/* Champs Mission */}
                {formData.type === 'mission' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Libellé de la mission</label>
                      <input
                        type="text"
                        value={formData.libelle}
                        onChange={(e) => setFormData({ ...formData, libelle: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        placeholder="Ex: Formation à Rabat"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lieu</label>
                      <input
                        type="text"
                        value={formData.lieu}
                        onChange={(e) => setFormData({ ...formData, lieu: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        placeholder="Ex: Rabat"
                        required
                      />
                    </div>
                  </>
                )}

                {/* Champs Représentation */}
                {formData.type === 'representation' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'activité</label>
                      <input
                        type="text"
                        value={formData.nom_activite}
                        onChange={(e) => setFormData({ ...formData, nom_activite: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        placeholder="Ex: Réunion interministérielle"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lieu</label>
                      <input
                        type="text"
                        value={formData.lieu}
                        onChange={(e) => setFormData({ ...formData, lieu: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        placeholder="Ex: Yamoussoukro"
                        required
                      />
                    </div>
                  </>
                )}

                {/* Période */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
                    <input
                      type="date"
                      value={formData.date_debut}
                      onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
                    <input
                      type="date"
                      value={formData.date_fin}
                      min={formData.date_debut}
                      onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>
                </div>

                {/* Heures (représentation uniquement) */}
                {formData.type === 'representation' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Heure début</label>
                      <input
                        type="time"
                        value={formData.heure_debut}
                        onChange={(e) => setFormData({ ...formData, heure_debut: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Heure fin</label>
                      <input
                        type="time"
                        value={formData.heure_fin}
                        onChange={(e) => setFormData({ ...formData, heure_fin: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Document (représentation uniquement) */}
                {formData.type === 'representation' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document justificatif</label>
                    <input
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file && file.size > 5 * 1024 * 1024) {
                          alert('Le fichier dépasse la limite de 5 Mo');
                          e.target.value = '';
                          return;
                        }
                        setFormData({ ...formData, fichier: file });
                      }}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                    <p className="text-xs text-gray-500 mt-1">PDF, JPG ou PNG (max 5 Mo)</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 text-white rounded-lg font-medium disabled:opacity-50"
                    style={{ backgroundColor: '#f39323' }}
                  >
                    {submitting ? 'Envoi...' : 'Assigner'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <DataTable
          data={tableConfig.data}
          columns={tableConfig.columns}
          searchableFields={tableConfig.searchableFields}
          showColumnFilters={false}
          loading={loading}
          emptyMessage={
            filter === 'all' ? "Aucun agent" :
            filter === 'en_mission' ? "Aucune mission en cours" :
            "Aucune représentation en cours"
          }
          pageSize={15}
        />
      </div>
    </Layout>
  );
}
