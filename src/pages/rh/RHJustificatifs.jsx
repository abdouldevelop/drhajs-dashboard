/**
 * Page RH - Gestion des justificatifs
 * Double validation : Directeur puis DRHAJS (RH)
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';
import { JUSTIFICATIF_STATUS_LABELS, JUSTIFICATIF_STATUS_BADGES, API_BASE_URL } from '../../utils/constants';

// Formater une date ISO en DD/MM/YYYY
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// Obtenir l'icone selon le type de fichier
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

// Verifier si c'est une image
const isImage = (filename) => {
  if (!filename) return false;
  const ext = filename.split('.').pop().toLowerCase();
  return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
};

export default function RHJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    loadJustificatifs();
  }, []);

  // Fonction utilitaire pour extraire les donnees de la reponse API
  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadJustificatifs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getJustificatifs({}).catch(() => null);
      const data = extractData(res);
      setJustificatifs(data);
    } catch (err) {
      console.error(err);
      setJustificatifs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleValider = async (id) => {
    if (!confirm('Valider ce justificatif (validation DRHAJS) ?')) return;
    try {
      await rhApi.validerJustificatif(id);
      loadJustificatifs();
    } catch (err) {
      alert(err.message || 'Erreur lors de la validation');
    }
  };

  const handleRejeter = async (id) => {
    const motif = prompt('Motif du rejet DRHAJS (obligatoire) :');
    if (motif === null) return;
    if (!motif.trim()) {
      alert('Le motif de rejet est obligatoire');
      return;
    }
    try {
      await rhApi.rejeterJustificatif(id, motif);
      loadJustificatifs();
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
        render: (row) => {
          const nomAgent = row.agent_nom || row.nom_agent ||
            (row.agent ? `${row.agent.nom || ''} ${row.agent.prenom || ''}`.trim() : '') ||
            `${row.nom || ''} ${row.prenom || ''}`.trim() ||
            'Agent inconnu';
          const matricule = row.matricule_agent || row.matricule || row.agent?.matricule || '';
          return (
            <div>
              <div className="font-medium text-gray-900">{nomAgent}</div>
              {matricule && <div className="text-xs text-gray-500">{matricule}</div>}
            </div>
          );
        }
      },
      {
        key: 'type',
        header: 'Type',
        sortable: true,
        render: (row) => <span>{row.type}</span>
      },
      {
        key: 'date_debut',
        header: 'Periode',
        sortable: true,
        render: (row) => (
          <span className="text-sm">{formatDisplayDate(row.date_debut)} &rarr; {formatDisplayDate(row.date_fin)}</span>
        )
      },
      {
        key: 'motif_libelle',
        header: 'Motif',
        sortable: true,
        render: (row) => <span>{row.motif_libelle}</span>
      },
      {
        key: 'soumis_par_nom',
        header: 'Soumis par',
        sortable: true,
        render: (row) => <span className="text-sm text-gray-500">{row.soumis_par_nom}</span>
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
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'center',
        render: (row) => row.statut === 'valide_directeur' ? (
          <div className="flex justify-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); handleValider(row.id); }}
              className="text-green-600 hover:bg-green-50 text-sm px-3 py-1 rounded-lg font-medium"
            >
              Valider
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleRejeter(row.id); }}
              className="text-red-600 hover:bg-red-50 text-sm px-3 py-1 rounded-lg font-medium"
            >
              Rejeter
            </button>
          </div>
        ) : (
          <span className="text-gray-300 text-sm">-</span>
        )
      }
    ];

    return baseColumns;
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des justificatifs
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={justificatifs}
          columns={columns}
          searchableFields={['agent_nom', 'nom_agent', 'nom', 'prenom', 'matricule_agent', 'matricule', 'type', 'motif_libelle', 'soumis_par_nom']}
          loading={loading}
          emptyMessage="Aucun justificatif"
          pageSize={15}
          showColumnFilters={false}
        />

        {/* Modal Previsualisation Document - Style ameliore */}
        {previewDoc && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setPreviewDoc(null); }}
          >
            <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/80">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{previewDoc.isImage ? '🖼️' : '📄'}</span>
                  <div>
                    <h3 className="font-semibold text-base text-gray-900">{previewDoc.nom}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Previsualisation du document</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewDoc.url}
                    download={previewDoc.nom}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-white transition-colors hover:opacity-90"
                    style={{ backgroundColor: '#49655a' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Telecharger
                  </a>
                  <a
                    href={previewDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Ouvrir
                  </a>
                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="ml-1 p-2 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-gray-700 transition-colors"
                    title="Fermer"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              {/* Content */}
              <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center min-h-[500px] p-6">
                {previewDoc.isImage ? (
                  <img
                    src={previewDoc.url}
                    alt={previewDoc.nom}
                    className="max-w-full max-h-[75vh] rounded-lg shadow-lg object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <iframe
                    src={previewDoc.url}
                    title={previewDoc.nom}
                    className="w-full h-[75vh] rounded-lg border border-gray-200 bg-white shadow-sm"
                  />
                )}
                {previewDoc.isImage && (
                  <div className="hidden flex-col items-center gap-3 text-gray-500">
                    <span className="text-4xl">📎</span>
                    <p>Impossible de charger l'image</p>
                    <a
                      href={previewDoc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Ouvrir dans un nouvel onglet
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
