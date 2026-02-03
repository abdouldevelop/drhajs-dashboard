/**
 * Page Secrétaire - Gestion des justificatifs de sa direction
 * Le secrétaire peut soumettre des justificatifs pour les agents de sa direction
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { secretaireApi, adminApi } from '../../services/api';

export default function SecretaireJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [motifs, setMotifs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');

  const [formData, setFormData] = useState({
    agent_id: '',
    motif_id: '',
    date_debut: new Date().toISOString().split('T')[0],
    date_fin: new Date().toISOString().split('T')[0],
    commentaire: '',
    fichier: null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [justRes, motifsRes, agentsRes] = await Promise.all([
        secretaireApi.getJustificatifs(),
        adminApi.getMotifs(),
        secretaireApi.getAgents()
      ]);
      setJustificatifs(justRes.data || []);
      setMotifs(motifsRes.data || []);
      setAgents(agentsRes.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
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
      setShowForm(false);
      setFormData({
        agent_id: '',
        motif_id: '',
        date_debut: new Date().toISOString().split('T')[0],
        date_fin: new Date().toISOString().split('T')[0],
        commentaire: '',
        fichier: null
      });
      loadData();
    } catch (err) {
      setError('Erreur lors de la soumission');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      en_attente: 'bg-yellow-100 text-yellow-800',
      valide: 'bg-green-100 text-green-800',
      rejete: 'bg-red-100 text-red-800'
    };
    const labels = {
      en_attente: 'En attente',
      valide: 'Validé',
      rejete: 'Rejeté'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredJustificatifs = useMemo(() => {
    if (filter === 'all') return justificatifs;
    return justificatifs.filter(j => j.statut === filter);
  }, [justificatifs, filter]);

  const columns = [
    {
      key: 'agent_nom',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-medium">{row.agent_nom}</div>
          <div className="text-sm text-gray-500">{row.agent_matricule}</div>
        </div>
      )
    },
    {
      key: 'motif_libelle',
      header: 'Motif',
      sortable: true,
      render: (row) => <span>{row.motif_libelle}</span>
    },
    {
      key: 'date_debut',
      header: 'Période',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-sm">{row.date_debut} - {row.date_fin}</span>
      )
    },
    {
      key: 'statut',
      header: 'Statut',
      align: 'center',
      sortable: true,
      render: (row) => getStatusBadge(row.statut)
    },
    {
      key: 'created_at',
      header: 'Date soumission',
      align: 'center',
      sortable: true,
      render: (row) => <span className="text-sm text-gray-500">{row.created_at}</span>
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Justificatifs</h1>
            <p className="text-gray-500 mt-1">{filteredJustificatifs.length} justificatif(s)</p>
          </div>
          <div className="flex gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="valide">Validés</option>
              <option value="rejete">Rejetés</option>
            </select>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 text-white rounded-lg text-sm font-medium"
              style={{ backgroundColor: '#f39323' }}
            >
              + Nouveau justificatif
            </button>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        {/* Modal Formulaire */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                Soumettre un justificatif
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Agent</label>
                  <select
                    value={formData.agent_id}
                    onChange={(e) => setFormData({ ...formData, agent_id: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    required
                  >
                    <option value="">Sélectionner un agent</option>
                    {agents.map(agent => (
                      <option key={agent.id} value={agent.id}>
                        {agent.nom} {agent.prenom} - {agent.matricule}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
                  <select
                    value={formData.motif_id}
                    onChange={(e) => setFormData({ ...formData, motif_id: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    required
                  >
                    <option value="">Sélectionner un motif</option>
                    {motifs.map(motif => (
                      <option key={motif.id} value={motif.id}>{motif.libelle}</option>
                    ))}
                  </select>
                </div>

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
                      onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
                  <textarea
                    value={formData.commentaire}
                    onChange={(e) => setFormData({ ...formData, commentaire: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pièce jointe</label>
                  <input
                    type="file"
                    onChange={(e) => setFormData({ ...formData, fichier: e.target.files[0] })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <p className="text-xs text-gray-500 mt-1">PDF, JPG ou PNG (max 5 Mo)</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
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
                    {submitting ? 'Envoi...' : 'Soumettre'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Liste des justificatifs */}
        <DataTable
          data={filteredJustificatifs}
          columns={columns}
          searchableFields={['agent_nom', 'agent_matricule', 'motif_libelle']}
          loading={loading}
          emptyMessage="Aucun justificatif"
          pageSize={15}
        />
      </div>
    </Layout>
  );
}
