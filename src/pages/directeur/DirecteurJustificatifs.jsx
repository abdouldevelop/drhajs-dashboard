/**
 * Page Directeur - Gestion des justificatifs de sa direction
 * - Le directeur peut soumettre des justificatifs (validés directeur automatiquement, en attente DRHAJS)
 * - Le directeur valide/rejette les justificatifs soumis par la secrétaire
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { directeurApi } from '../../services/api';
import { JUSTIFICATIF_STATUS_LABELS, JUSTIFICATIF_STATUS_BADGES, API_BASE_URL } from '../../utils/constants';

// Formater une date ISO en DD/MM/YYYY
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// Obtenir l'icône selon le type de fichier
const getFileIcon = (filename) => {
  if (!filename) return '📎';
  const ext = filename.split('.').pop().toLowerCase();
  if (ext === 'pdf') return '📄';
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return '🖼️';
  return '📎';
};

// Construire l'URL du document
const getDocumentUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('/uploads')) {
    return `${API_BASE_URL}${path}`;
  }
  const filename = path.split('/').pop();
  return `${API_BASE_URL}/uploads/justificatifs/${filename}`;
};

// Vérifier si c'est une image
const isImage = (filename) => {
  if (!filename) return false;
  const ext = filename.split('.').pop().toLowerCase();
  return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
};

export default function DirecteurJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [motifs, setMotifs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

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
        directeurApi.getJustificatifs(),
        directeurApi.getMotifs(),
        directeurApi.getAgents()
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

      await directeurApi.createJustificatif(data);
      setShowForm(false);
      setFormData({
        agent_id: '',
        motif_id: '',
        date_debut: new Date().toISOString().split('T')[0],
        date_fin: new Date().toISOString().split('T')[0],
        commentaire: '',
        fichier: null
      });
      setSuccessMessage('Justificatif soumis avec succès');
      setTimeout(() => setSuccessMessage(null), 4000);
      loadData();
    } catch (err) {
      setError('Erreur lors de la soumission');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleValider = async (id) => {
    if (!confirm('Valider ce justificatif (validation Directeur) ?')) return;
    try {
      await directeurApi.validerJustificatif(id);
      loadData();
    } catch (err) {
      alert(err.message || 'Erreur lors de la validation');
    }
  };

  const handleRejeter = async (id) => {
    const motif = prompt('Motif du rejet (optionnel):');
    if (motif === null) return;
    try {
      await directeurApi.rejeterJustificatif(id, motif);
      loadData();
    } catch (err) {
      alert(err.message || 'Erreur lors du rejet');
    }
  };

  const columns = useMemo(() => {
    const baseColumns = [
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
          <span className="text-sm">{formatDisplayDate(row.date_debut)} - {formatDisplayDate(row.date_fin)}</span>
        )
      },
      {
        key: 'soumis_par_nom',
        header: 'Soumis par',
        sortable: true,
        render: (row) => (
          <span className="text-sm text-gray-500">{row.soumis_par_nom || '-'}</span>
        )
      },
      {
        key: 'statut',
        header: 'Statut',
        align: 'center',
        sortable: true,
        render: (row) => (
          <div className="flex flex-col items-center gap-1">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${JUSTIFICATIF_STATUS_BADGES[row.statut] || 'bg-gray-100 text-gray-800'}`}>
              {JUSTIFICATIF_STATUS_LABELS[row.statut] || row.statut}
            </span>
            {(row.statut === 'rejete_directeur' && row.motif_rejet) && (
              <span className="text-xs text-red-500 italic max-w-[200px] truncate" title={row.motif_rejet}>
                {row.motif_rejet}
              </span>
            )}
            {(row.statut === 'rejete_rh' && row.motif_rejet_rh) && (
              <span className="text-xs text-red-500 italic max-w-[200px] truncate" title={row.motif_rejet_rh}>
                {row.motif_rejet_rh}
              </span>
            )}
          </div>
        )
      },
      {
        key: 'created_at',
        header: 'Date soumission',
        align: 'center',
        sortable: true,
        render: (row) => <span className="text-sm text-gray-500">{formatDisplayDate(row.created_at)}</span>
      },
      {
        key: 'document_path',
        header: 'Document',
        align: 'center',
        render: (row) => row.document_path ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setPreviewDoc({
                url: getDocumentUrl(row.document_path),
                nom: row.document_nom || 'Document',
                isImage: isImage(row.document_nom || row.document_path)
              });
            }}
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline"
            title={row.document_nom || 'Voir le document'}
          >
            <span>{getFileIcon(row.document_nom)}</span>
            <span className="text-sm">Voir</span>
          </button>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        )
      }
    ];

    // Actions de validation/rejet pour les justificatifs en_attente (soumis par secrétaire)
    baseColumns.push({
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => row.statut === 'en_attente' ? (
        <div className="flex justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleValider(row.id); }}
            className="text-green-600 hover:bg-green-50 text-sm px-3 py-1 rounded-lg"
          >
            Valider
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleRejeter(row.id); }}
            className="text-red-600 hover:bg-red-50 text-sm px-3 py-1 rounded-lg"
          >
            Rejeter
          </button>
        </div>
      ) : (
        <span className="text-gray-300 text-sm">-</span>
      )
    });

    return baseColumns;
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Justificatifs</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 text-white rounded-lg text-sm font-medium"
            style={{ backgroundColor: '#f39323' }}
          >
            + Nouveau justificatif
          </button>
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {successMessage}
          </div>
        )}
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        {/* Modal Formulaire */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                Soumettre un justificatif
              </h2>
              <p className="text-sm text-blue-600 bg-blue-50 rounded-lg px-3 py-2 mb-4">
                Les justificatifs soumis par le directeur sont validés automatiquement (validation directeur), puis en attente de validation DRHAJS.
              </p>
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
                      min={formData.date_debut}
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
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Envoi en cours...
                      </span>
                    ) : 'Soumettre'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Liste des justificatifs */}
        <DataTable
          data={justificatifs}
          columns={columns}
          searchableFields={['agent_nom', 'agent_matricule', 'motif_libelle', 'soumis_par_nom']}
          loading={loading}
          emptyMessage="Aucun justificatif"
          pageSize={15}
          showColumnFilters={false}
        />

        {/* Modal Prévisualisation Document */}
        {previewDoc && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl w-full max-w-4xl mx-4 max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold text-lg" style={{ color: '#49655a' }}>
                  {previewDoc.nom}
                </h3>
                <div className="flex items-center gap-2">
                  <a
                    href={previewDoc.url}
                    download={previewDoc.nom}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Télécharger
                  </a>
                  <a
                    href={previewDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Ouvrir
                  </a>
                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 bg-gray-50 flex items-center justify-center min-h-[400px]">
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.nom}
                  className={previewDoc.isImage ? "max-w-full max-h-[70vh] rounded shadow-lg border-0" : "w-full h-[70vh] rounded border"}
                  style={previewDoc.isImage ? { minWidth: '300px', minHeight: '300px' } : {}}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
