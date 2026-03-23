import { useState, useEffect } from 'react';
import { getRetards } from '../services/api';

export default function Retards() {
  const [retards, setRetards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadRetards();
  }, [selectedDate]);

  async function loadRetards() {
    try {
      setLoading(true);
      const response = await getRetards(new Date(selectedDate));
      if (response.success) {
        setRetards(response.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des retards');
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
          <button onClick={loadRetards} className="btn-primary">
            Actualiser
          </button>
        </div>
      </div>

      {/* Résumé */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⏰</span>
          <div>
            <p className="font-semibold text-yellow-800">{retards.length} agent(s) en retard</p>
            <p className="text-sm text-yellow-600">pour le {new Date(selectedDate).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
      </div>

      {/* Liste des retards */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
            <button onClick={loadRetards} className="mt-4 btn-primary">
              Réessayer
            </button>
          </div>
        ) : retards.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">🎉</span>
            <p className="mt-4 text-gray-600">Aucun retard pour cette date</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#49655a' }}>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Agent</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Matricule</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Site</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Arrivée</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Durée retard</th>
                </tr>
              </thead>
              <tbody>
                {retards.map((agent, index) => (
                  <tr key={agent.id_employee || index} className={`border-b border-gray-50 hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-medium text-sm mr-3">
                          {agent.nom_complet?.charAt(0) || '?'}
                        </div>
                        <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{agent.matricule}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{agent.site}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{agent.arrivee}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block min-w-[60px] px-2 py-0.5 rounded text-xs font-bold bg-orange-50 text-orange-700">{agent.duree_retard}</span>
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
