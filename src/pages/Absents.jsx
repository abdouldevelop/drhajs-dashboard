import { useState, useEffect } from 'react';
import { getAbsents } from '../services/api';

export default function Absents() {
  const [absents, setAbsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadAbsents();
  }, [selectedDate]);

  async function loadAbsents() {
    try {
      setLoading(true);
      const response = await getAbsents(new Date(selectedDate));
      if (response.success) {
        setAbsents(response.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des absents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="card">
        <div className="flex items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button onClick={loadAbsents} className="btn-primary">
            Actualiser
          </button>
        </div>
      </div>

      {/* Résumé */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <p className="font-semibold text-red-800">{absents.length} agent(s) absent(s)</p>
            <p className="text-sm text-red-600">pour le {new Date(selectedDate).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
      </div>

      {/* Liste des absents */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
            <button onClick={loadAbsents} className="mt-4 btn-primary">
              Réessayer
            </button>
          </div>
        ) : absents.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">✅</span>
            <p className="mt-4 text-gray-600">Aucun absent pour cette date</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Agent</th>
                  <th className="table-header">Matricule</th>
                  <th className="table-header">Site</th>
                  <th className="table-header">Dernier pointage</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {absents.map((agent, index) => (
                  <tr key={agent.id_employee || index}>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-medium text-sm mr-3">
                          {agent.nom_complet?.charAt(0) || '?'}
                        </div>
                        <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                      </div>
                    </td>
                    <td className="table-cell text-gray-500">{agent.matricule}</td>
                    <td className="table-cell text-gray-500">{agent.site}</td>
                    <td className="table-cell">
                      <span className="text-gray-600">
                        {agent.dernier_pointage
                          ? new Date(agent.dernier_pointage).toLocaleDateString('fr-FR')
                          : 'Jamais'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
