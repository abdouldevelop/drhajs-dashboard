import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { statsApi } from '../../services/api';
import { formatDuration } from '../../utils/formatDuration';

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [periode, setPeriode] = useState({ date_debut: '', date_fin: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Définir la période par défaut (mois en cours)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setPeriode({
      date_debut: firstDay.toISOString().split('T')[0],
      date_fin: lastDay.toISOString().split('T')[0]
    });
  }, []);

  useEffect(() => {
    if (periode.date_debut && periode.date_fin) {
      loadStats();
    }
  }, [periode]);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractStats = (response) => {
    if (!response) return null;
    // Si c'est directement un objet stats (pas un tableau)
    if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
      return response.data;
    }
    if (typeof response === 'object' && !Array.isArray(response)) {
      return response;
    }
    return null;
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await statsApi.getGlobal(periode);
      const statsData = extractStats(response);
      setStats(statsData);
      // Pas d'erreur si pas de données, on affiche juste des valeurs vides
    } catch (err) {
      // Seulement afficher l'erreur si c'est une vraie erreur réseau/serveur
      if (err.message && !err.message.includes('404')) {
        setError('Erreur lors du chargement des statistiques');
      }
      console.error(err);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    alert('Export en cours de développement');
  };

  if (loading && !stats) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Statistiques globales
          </h1>
          <button
            onClick={handleExport}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Exporter
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        {/* Filtres période */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
              <input
                type="date"
                value={periode.date_debut}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setPeriode({ ...periode, date_debut: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
              <input
                type="date"
                value={periode.date_fin}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setPeriode({ ...periode, date_fin: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={loadStats}
                className="px-4 py-2 text-white rounded-lg"
                style={{ backgroundColor: '#f39323' }}
              >
                Appliquer
              </button>
            </div>
          </div>
        </div>

        {/* Indicateurs principaux */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total agents actifs"
            value={stats?.total_agents || '-'}
            icon="👥"
          />
          <StatCard
            title="Taux de présence"
            value={stats?.taux_presence != null ? `${Number(stats.taux_presence).toFixed(1)}%` : '-'}
            icon="✅"
            color={stats?.taux_presence >= 80 ? 'green' : stats?.taux_presence >= 60 ? 'orange' : 'red'}
          />
          <StatCard
            title="Taux d'absence"
            value={stats?.taux_absence != null ? `${Number(stats.taux_absence).toFixed(1)}%` : '-'}
            icon="❌"
            subtitle={stats?.absences_justifiees ? `${stats.absences_justifiees} justifiée(s)` : null}
          />
          <StatCard
            title="Taux de retard"
            value={stats?.taux_retard != null ? `${Number(stats.taux_retard).toFixed(1)}%` : '-'}
            icon="⏰"
          />
        </div>

        {/* Statistiques détaillées */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Heures */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
              Heures travaillées
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total heures travaillées</span>
                <span className="font-bold text-lg">
                  {formatDuration(stats?.total_heures)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Heures supplémentaires</span>
                <span className="font-bold text-lg text-blue-600">
                  {formatDuration(stats?.heures_supplementaires)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-gray-600">Heures de retard</span>
                <span className="font-bold text-lg text-orange-600">
                  {formatDuration(stats?.heures_retard)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Moyenne heures/jour/agent</span>
                <span className="font-bold text-lg">
                  {formatDuration(stats?.moyenne_heures_jour)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Heures prévues/agent/jour</span>
                <span className="font-bold text-lg">8h</span>
              </div>
            </div>
          </div>

          {/* Absences */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
              Répartition des absences
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-gray-600">Absences justifiée(s)</span>
                <span className="font-bold text-lg text-green-600">
                  {stats?.absences_justifiees || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="text-gray-600">Absences non justifiée(s)</span>
                <span className="font-bold text-lg text-red-600">
                  {stats?.absences_non_justifiees || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-gray-600">Missions</span>
                <span className="font-bold text-lg text-blue-600">
                  {stats?.missions || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Comparatif par direction */}
        {stats?.par_direction && stats.par_direction.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
              Comparatif par direction
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: '#49655a' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Direction</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Agents</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Présence</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Absence</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Retard</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.par_direction.map((dir, index) => (
                    <tr key={index} className={`border-b border-gray-50 hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="px-4 py-3 font-medium">{dir.nom || dir.direction}</td>
                      <td className="px-4 py-3 text-center">{dir.agents || dir.effectif || 0}</td>
                      <td className="px-4 py-3 text-center text-green-600">
                        {dir.taux_presence != null ? `${Number(dir.taux_presence).toFixed(1)}%` : '-'}
                      </td>
                      <td className="px-4 py-3 text-center text-red-600">
                        {dir.taux_absence != null ? `${Number(dir.taux_absence).toFixed(1)}%` : '-'}
                      </td>
                      <td className="px-4 py-3 text-center text-orange-600">
                        {dir.taux_retard != null ? `${Number(dir.taux_retard).toFixed(1)}%` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
