import { useState, useEffect } from 'react';
import { getAbsents } from '../services/api';
import { adminApi } from '../services/api';

export default function Absents() {
  const [absents, setAbsents] = useState([]);
  const [directions, setDirections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDirection, setSelectedDirection] = useState('');

  // Charger les directions une seule fois
  useEffect(() => {
    adminApi.getDirections().then(res => {
      const dirs = res?.data || res || [];
      const mapped = dirs.map(d => ({ code: d.code, nom: d.nom || d.code }))
        .sort((a, b) => a.nom.localeCompare(b.nom));
      setDirections(mapped);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    loadAbsents();
  }, [selectedDate, selectedDirection]);

  async function loadAbsents() {
    try {
      setLoading(true);
      const response = await getAbsents(new Date(selectedDate), selectedDirection);
      if (response.success) {
        setAbsents(response.absents || response.data || []);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des absents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const justifies = absents.filter(a => a.type_absence === 'justifiee');
  const nonJustifies = absents.filter(a => a.type_absence !== 'justifiee');

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Direction</label>
            <select
              value={selectedDirection}
              onChange={(e) => setSelectedDirection(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-400"
            >
              <option value="">Toutes les directions</option>
              {directions.map(d => (
                <option key={d.code} value={d.code}>{d.nom}</option>
              ))}
            </select>
          </div>
          <button
            onClick={loadAbsents}
            className="px-4 py-2 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#f39323' }}
          >
            Actualiser
          </button>
        </div>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">Total absents</p>
          <p className="text-2xl font-bold text-red-800">{absents.length}</p>
          <p className="text-xs text-red-500 mt-1">
            pour le {new Date(selectedDate).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-sm text-orange-600">Non justifiée(s)</p>
          <p className="text-2xl font-bold text-orange-800">{nonJustifies.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600">Justifiée(s)</p>
          <p className="text-2xl font-bold text-green-800">{justifies.length}</p>
        </div>
      </div>

      {/* Liste des absents */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
            <button onClick={loadAbsents} className="mt-4 px-4 py-2 text-white rounded-lg text-sm font-medium" style={{ backgroundColor: '#49655a' }}>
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
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#49655a' }}>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Agent</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Matricule</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Direction</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Site</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Statut</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Dernier pointage</th>
                </tr>
              </thead>
              <tbody>
                {absents.map((agent, index) => (
                  <tr key={agent.id || index} className={`border-b border-gray-50 hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-medium text-sm mr-3">
                          {agent.nom_complet?.charAt(0) || '?'}
                        </div>
                        <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 font-mono">{agent.matricule}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{agent.direction_nom || agent.direction_code || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{agent.site || '-'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[100px] px-2 py-0.5 rounded text-xs font-bold text-center ${
                        agent.type_absence === 'justifiee'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-orange-50 text-orange-700'
                      }`}>
                        {agent.type_absence === 'justifiee' ? 'Justifiée' : 'Non justifiée'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {agent.dernier_pointage
                        ? new Date(agent.dernier_pointage).toLocaleDateString('fr-FR')
                        : 'Jamais'}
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
