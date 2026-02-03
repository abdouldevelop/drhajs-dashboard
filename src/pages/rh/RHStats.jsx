/**
 * Page RH - Statistiques détaillées
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import PeriodSelector from '../../components/common/PeriodSelector';
import { rhApi } from '../../services/api';

export default function RHStats() {
  const [stats, setStats] = useState(null);
  const [directionsStats, setDirectionsStats] = useState([]);
  const [sitesStats, setSitesStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadStats();
  }, [selectedDate]);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractData = (response, isArray = true) => {
    if (!response) return isArray ? [] : null;
    if (isArray) {
      if (Array.isArray(response)) return response;
      if (Array.isArray(response.data)) return response.data;
      return [];
    } else {
      if (response.stats && typeof response.stats === 'object') return response.stats;
      if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) return response.data;
      if (response.total_agents !== undefined || response.presents !== undefined) return response;
      if (typeof response === 'object' && !Array.isArray(response)) return response;
      return null;
    }
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, directionsRes, sitesRes] = await Promise.all([
        rhApi.getGlobalStats(selectedDate).catch(() => null),
        rhApi.getStatsByDirection(selectedDate).catch(() => null),
        rhApi.getStatsBySite(selectedDate).catch(() => null)
      ]);

      setStats(extractData(statsRes, false));
      setDirectionsStats(extractData(directionsRes, true));
      setSitesStats(extractData(sitesRes, true));
    } catch (err) {
      console.error('Stats error:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Statistiques détaillées
            </h1>
            <p className="text-gray-500 mt-1">
              Analyse des présences et performances
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <button
              onClick={loadStats}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Actualiser"
            >
              🔄
            </button>
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
            <button
              onClick={loadStats}
              className="ml-4 underline hover:no-underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Statistiques globales */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Total Agents"
              value={stats.total_agents || 0}
              icon="👥"
              color="#49655a"
            />
            <StatCard
              title="Présents"
              value={stats.presents || 0}
              icon="✅"
              color="#4CAF50"
              subtitle={`Taux: ${stats.taux_presence || 0}%`}
            />
            <StatCard
              title="Absents"
              value={stats.absents || 0}
              icon="❌"
              color="#c62828"
              subtitle={`${stats.absents_justifies || 0} justifiés`}
            />
            <StatCard
              title="Retards"
              value={stats.retards || 0}
              icon="⏰"
              color="#f39323"
            />
            <StatCard
              title="En mission"
              value={stats.en_mission || 0}
              icon="✈️🚗"
              color="#9C27B0"
            />
          </div>
        )}

        {/* Statistiques par direction */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
              Statistiques par Direction
            </h2>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Chargement...</div>
            ) : directionsStats.length === 0 ? (
              <div className="p-8 text-center text-gray-500">Aucune donnée disponible</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Direction</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Total</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-green-600">Présents</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-red-600">Absents</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-orange-600">Retards</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-purple-600">Missions</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-blue-600">Taux présence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {directionsStats.map((dir, index) => (
                    <tr key={dir.direction_id || dir.id || index} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-700">
                          {dir.direction_nom || dir.nom || '-'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {dir.direction_code || dir.code}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold">
                        {dir.total_agents || dir.effectif || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-green-600 font-semibold">
                        {dir.presents || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-red-600 font-semibold">
                        {dir.absents || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-orange-600 font-semibold">
                        {dir.retards || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-purple-600 font-semibold">
                        {dir.en_mission || 0}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className="font-bold"
                          style={{ color: (dir.taux_presence || dir.taux || 0) > 70 ? '#4CAF50' : '#f39323' }}
                        >
                          {dir.taux_presence || dir.taux || 0}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Statistiques par site */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
              Statistiques par Site
            </h2>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Chargement...</div>
            ) : sitesStats.length === 0 ? (
              <div className="p-8 text-center text-gray-500">Aucune donnée disponible</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Site</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Total</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-green-600">Présents</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-red-600">Absents</th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-blue-600">Taux présence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sitesStats.map((site, index) => (
                    <tr key={site.site_code || site.code || index} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-700">
                          {site.site_nom || site.nom || '-'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {site.site_code || site.code}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold">
                        {site.total_agents || site.effectif || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-green-600 font-semibold">
                        {site.presents || 0}
                      </td>
                      <td className="px-4 py-3 text-center text-red-600 font-semibold">
                        {site.absents || 0}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className="font-bold"
                          style={{ color: (site.taux_presence || site.taux || 0) > 70 ? '#4CAF50' : '#f39323' }}
                        >
                          {site.taux_presence || site.taux || 0}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
