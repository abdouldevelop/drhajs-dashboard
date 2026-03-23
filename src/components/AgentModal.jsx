import { useState, useEffect } from 'react';
import { getAgentDetail } from '../services/api';
import { formatDuration } from '../utils/formatDuration';

export default function AgentModal({ agent, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (agent?.id_employee) {
      loadDetails();
    }
  }, [agent]);

  async function loadDetails() {
    try {
      setLoading(true);
      const response = await getAgentDetail(agent.id_employee);
      if (response.success) {
        setDetails(response.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des détails');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (!agent) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header - Vert #49655a */}
        <div className="text-white p-6" style={{ backgroundColor: '#49655a' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
                style={{ backgroundColor: '#f39323' }}
              >
                {agent.nom_complet?.charAt(0) || '?'}
              </div>
              <div>
                <h2 className="text-xl font-bold">{agent.nom_complet}</h2>
                <p className="text-white/80">{agent.matricule}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div
                className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: '#f39323', borderTopColor: 'transparent' }}
              ></div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600">{error}</p>
              <button onClick={loadDetails} className="mt-4 btn-primary">
                Réessayer
              </button>
            </div>
          ) : details ? (
            <div className="space-y-6">
              {/* Info agent */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">ID:</span>
                    <span className="ml-2 text-gray-800">{details.agent?.id_employee}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Site:</span>
                    <span className="ml-2 text-gray-800">{details.agent?.site}</span>
                  </div>
                </div>
              </div>

              {/* Stats du mois */}
              {details.stats_mois && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Statistiques du mois ({details.stats_mois.mois}/{details.stats_mois.annee})
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#fef3e2' }}>
                      <p className="text-2xl font-bold" style={{ color: '#f39323' }}>{details.stats_mois.jours_travailles}</p>
                      <p className="text-xs text-gray-500">Jours travaillés</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#e8f0ed' }}>
                      <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{formatDuration(details.stats_mois.total_heures)}</p>
                      <p className="text-xs text-gray-500">Total heures</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#fff8e1' }}>
                      <p className="text-2xl font-bold" style={{ color: '#f9a825' }}>{details.stats_mois.nb_retards}</p>
                      <p className="text-xs text-gray-500">Retards</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#fce4ec' }}>
                      <p className="text-2xl font-bold" style={{ color: '#c62828' }}>{formatDuration(details.stats_mois.heures_sup)}</p>
                      <p className="text-xs text-gray-500">Heures sup</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Historique */}
              {details.historique && details.historique.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Historique récent</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {details.historique.map((jour, index) => (
                      <div key={jour.day || index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                        <div>
                          <p className="font-medium text-gray-800">
                            {new Date(jour.day).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                          </p>
                          <p className="text-sm text-gray-500">
                            {jour.arrivee} - {jour.depart || 'En cours'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-800">{formatDuration(jour.total_heures)}</p>
                          {jour.statut === 'RETARD' && (
                            <span className="badge badge-warning text-xs">Retard</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
