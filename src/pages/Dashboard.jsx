import { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import AgentTable from '../components/AgentTable';
import ActivityFeed from '../components/ActivityFeed';
import { getDashboard, getActivite } from '../services/api';
import { formatDuration } from '../utils/formatDuration';

export default function Dashboard({ onAgentClick }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
    // Rafraîchir les données toutes les 30 secondes
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [dashRes, actRes] = await Promise.all([
        getDashboard(),
        getActivite(10)
      ]);

      if (dashRes.success) {
        setDashboardData(dashRes.data);
      }
      if (actRes.success) {
        setActivities(actRes.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={loadData} className="mt-4 btn-primary">
          Réessayer
        </button>
      </div>
    );
  }

  const resume = dashboardData?.resume || {};

  return (
    <div className="space-y-6">
      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Présents"
          value={resume.presents || 0}
          icon="👥"
          color="green"
          subtitle="agents aujourd'hui"
        />
        <StatCard
          title="Absents"
          value={resume.absents || 0}
          icon="🚫"
          color="red"
          subtitle="aujourd'hui"
        />
        <StatCard
          title="Heures moyennes"
          value={formatDuration(resume.moyenne_heures)}
          icon="📊"
          color="green"
          subtitle={`Total: ${formatDuration(resume.total_heures)}`}
        />
      </div>

      {/* Statistiques par site et activité */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Par site */}
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-gray-800 mb-4">Répartition par site</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboardData?.par_site?.map((site, index) => (
              <div key={site.site_code || index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-800">{site.site}</h4>
                  <span className="text-sm text-gray-500">{site.site_code}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-gray-800">{site.effectif}</span>
                    <span className="text-sm text-gray-500 ml-1">agents</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité récente */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Activité récente</h3>
            <button onClick={loadData} className="text-blue-600 hover:text-blue-700 text-sm">
              Actualiser
            </button>
          </div>
          <ActivityFeed activities={activities} />
        </div>
      </div>

      {/* Derniers pointages */}
      <div className="card">
        <h3 className="font-semibold text-gray-800 mb-4">Derniers pointages</h3>
        <AgentTable
          agents={dashboardData?.derniers_pointages || []}
          onAgentClick={onAgentClick}
        />
      </div>
    </div>
  );
}
