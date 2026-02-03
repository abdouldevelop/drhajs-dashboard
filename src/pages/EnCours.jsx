import { useState, useEffect } from 'react';
import { getEnCours } from '../services/api';

export default function EnCours() {
  const [enCours, setEnCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadEnCours();
    const interval = setInterval(loadEnCours, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadEnCours() {
    try {
      setLoading(true);
      const response = await getEnCours();
      if (response.success) {
        setEnCours(response.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const getPeriodeBadge = (periode) => {
    switch (periode) {
      case 'Matin':
        return <span className="badge badge-info">Matin</span>;
      case 'En pause':
        return <span className="badge badge-warning">En pause</span>;
      case 'Après pause':
        return <span className="badge badge-success">Après-midi</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-800">{periode}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Résumé */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔄</span>
            <div>
              <p className="font-semibold text-blue-800">{enCours.length} agent(s) en cours</p>
              <p className="text-sm text-blue-600">présents actuellement</p>
            </div>
          </div>
          <button onClick={loadEnCours} className="btn-secondary text-sm">
            Actualiser
          </button>
        </div>
      </div>

      {/* Liste */}
      <div className="card">
        {loading && enCours.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
            <button onClick={loadEnCours} className="mt-4 btn-primary">
              Réessayer
            </button>
          </div>
        ) : enCours.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">🏠</span>
            <p className="mt-4 text-gray-600">Aucun agent en cours actuellement</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enCours.map((agent, index) => (
              <div key={agent.id_employee || index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                      {agent.nom_complet?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{agent.nom_complet}</p>
                      <p className="text-sm text-gray-500">{agent.matricule}</p>
                    </div>
                  </div>
                  {getPeriodeBadge(agent.periode)}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><span className="text-gray-400">Site:</span> {agent.site}</p>
                  <p><span className="text-gray-400">Arrivée:</span> {agent.arrivee}</p>
                  {agent.pause && <p><span className="text-gray-400">Pause:</span> {agent.pause}</p>}
                  {agent.retour && <p><span className="text-gray-400">Retour:</span> {agent.retour}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
