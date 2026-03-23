import { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import { getRapportHebdo } from '../services/api';
import { formatDuration } from '../utils/formatDuration';

export default function RapportHebdo() {
  const [rapport, setRapport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Calculer les dates de la semaine en cours
  const getWeekDates = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { debut: monday, fin: sunday };
  };

  const [dateDebut, setDateDebut] = useState(getWeekDates().debut.toISOString().split('T')[0]);
  const [dateFin, setDateFin] = useState(getWeekDates().fin.toISOString().split('T')[0]);

  useEffect(() => {
    loadRapport();
  }, [dateDebut, dateFin]);

  async function loadRapport() {
    try {
      setLoading(true);
      const response = await getRapportHebdo(new Date(dateDebut), new Date(dateFin));
      if (response.success) {
        setRapport(response);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement du rapport');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="card">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
            <input
              type="date"
              value={dateDebut}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDateDebut(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
            <input
              type="date"
              value={dateFin}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDateFin(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button onClick={loadRapport} className="btn-primary">
            Générer le rapport
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 border-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
            <p className="text-gray-500">Génération du rapport...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
          <button onClick={loadRapport} className="mt-4 btn-primary">
            Réessayer
          </button>
        </div>
      ) : rapport ? (
        <>
          {/* Totaux */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Agents"
              value={rapport.totaux?.nb_agents || 0}
              icon="👥"
              color="blue"
            />
            <StatCard
              title="Jours travaillés"
              value={rapport.totaux?.total_jours || 0}
              icon="📅"
              color="green"
            />
            <StatCard
              title="Total heures"
              value={formatDuration(rapport.totaux?.total_heures)}
              icon="⏱️"
              color="purple"
            />
            <StatCard
              title="Retards"
              value={rapport.totaux?.total_retards || 0}
              icon="⏰"
              color="yellow"
            />
            <StatCard
              title="Heures sup"
              value={formatDuration(rapport.totaux?.total_heures_sup)}
              icon="📈"
              color="green"
            />
          </div>

          {/* Détail par agent */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Détail par agent</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: '#49655a' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Agent</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Matricule</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Site</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Jours</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Total heures</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Moyenne</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Retards</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Heures sup</th>
                  </tr>
                </thead>
                <tbody>
                  {rapport.data?.map((agent, index) => (
                    <tr key={agent.id_employee || index} className={`border-b border-gray-50 hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium text-sm mr-3">
                            {agent.nom_complet?.charAt(0) || '?'}
                          </div>
                          <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{agent.matricule}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{agent.site}</td>
                      <td className="px-4 py-3 text-center text-sm text-gray-900">{agent.jours_travailles}</td>
                      <td className="px-4 py-3 text-center text-sm font-medium text-gray-900">{formatDuration(agent.total_heures)}</td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600">{formatDuration(agent.moyenne_heures)}/j</td>
                      <td className="px-4 py-3 text-center">
                        {agent.nb_retards > 0 ? (
                          <span className="inline-block min-w-[40px] px-2 py-0.5 rounded text-xs font-bold bg-orange-50 text-orange-700">{agent.nb_retards}</span>
                        ) : (
                          <span className="text-gray-400">0</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {agent.heures_sup > 0 ? (
                          <span className="inline-block min-w-[40px] px-2 py-0.5 rounded text-xs font-bold bg-green-50 text-green-700">+{formatDuration(agent.heures_sup)}</span>
                        ) : (
                          <span className="text-gray-400">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
