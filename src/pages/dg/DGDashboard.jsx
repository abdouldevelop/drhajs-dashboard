/**
 * Dashboard Directeur Général
 * Statistiques globales (sans noms d'agents)
 */

import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { dgApi } from '../../services/api';
import { useDGDate } from '../../contexts/DGDateContext';

export default function DGDashboard() {
  const { selectedDate, setSelectedDate } = useDGDate();
  const [globalStats, setGlobalStats] = useState(null);
  const [directionsStats, setDirectionsStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
    // Actualisation automatique chaque 30 secondes
    const interval = setInterval(() => {
      loadStatssilent();
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  // Chargement silencieux (sans afficher le loading)
  const loadStatssilent = async () => {
    try {
      const [globalRes, directionsRes] = await Promise.all([
        dgApi.getGlobalStatsByDate(selectedDate).catch(() => null),
        dgApi.getStatsByDirectionByDate(selectedDate).catch(() => null)
      ]);

      setGlobalStats(extractGlobalStats(globalRes));
      setDirectionsStats(extractDirectionsStats(directionsRes));
    } catch (err) {
      console.error(err);
    }
  };

  // Fonction utilitaire pour extraire les données de la réponse API DG
  const extractGlobalStats = (response) => {
    if (!response) return null;
    if (response.data?.global) return response.data.global;
    if (response.global) return response.global;
    if (response.data && typeof response.data === 'object') return response.data;
    return response;
  };

  const extractDirectionsStats = (response) => {
    if (!response) return [];
    if (response.par_direction && Array.isArray(response.par_direction)) return response.par_direction;
    if (response.data?.par_direction && Array.isArray(response.data.par_direction)) return response.data.par_direction;
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [globalRes, directionsRes] = await Promise.all([
        dgApi.getGlobalStatsByDate(selectedDate).catch(() => null),
        dgApi.getStatsByDirectionByDate(selectedDate).catch(() => null)
      ]);

      console.log('DG Global response for date', selectedDate, ':', globalRes);
      console.log('DG Directions response for date', selectedDate, ':', directionsRes);

      setGlobalStats(extractGlobalStats(globalRes));
      setDirectionsStats(extractDirectionsStats(directionsRes));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const formatPercent = (value, total) => {
    if (!total) return '0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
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
        ) : globalStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Total Agents"
              value={globalStats.total_agents || 0}
              icon="👥"
              color="#49655a"
            />
            <StatCard
              title="Présents"
              value={globalStats.presents || 0}
              icon="✅"
              color="#4CAF50"
              subtitle={formatPercent(globalStats.presents, globalStats.total_agents)}
            />
            <StatCard
              title="Absents"
              value={globalStats.absents || 0}
              icon="❌"
              color="#c62828"
              subtitle={`${globalStats.absents_justifies || 0} justifié(s)`}
            />
            <StatCard
              title="Retards"
              value={globalStats.retards || 0}
              icon="⏰"
              color="#f39323"
            />
            <StatCard
              title="En Mission"
              value={globalStats.en_mission || 0}
              icon="✈️🚗"
              color="#2196F3"
            />
          </div>
        )}


        {/* Graphiques */}
        {globalStats && globalStats.total_agents > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Graphique circulaire Présence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Répartition Présence/Absence
              </h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  {/* SVG Graphique circulaire */}
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    {/* Cercle de fond */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#f3f4f6"
                      strokeWidth="20"
                    />
                    {/* Présents */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#4CAF50"
                      strokeWidth="20"
                      strokeDasharray={`${(globalStats.presents / globalStats.total_agents) * 251.2} 251.2`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  {/* Centre */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: '#49655a' }}>
                      {globalStats.taux_presence || 0}%
                    </span>
                    <span className="text-xs text-gray-500">Présence</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span className="text-sm text-gray-600">Présents: {globalStats.presents}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-200"></span>
                  <span className="text-sm text-gray-600">Absents: {globalStats.absents}</span>
                </div>
              </div>
            </div>

            {/* Top 5 Directions par taux de présence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Top 5 - Meilleurs taux de présence
              </h3>
              {directionsStats.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  Aucune donnée disponible
                </div>
              ) : (
                <div className="space-y-3">
                  {[...directionsStats]
                    .sort((a, b) => (b.taux_presence || 0) - (a.taux_presence || 0))
                    .slice(0, 5)
                    .map((item, index) => (
                      <div key={item.direction_code || index} className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#49655a' }}
                        >
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">
                              {item.direction_nom || item.nom || '-'}
                              <span className="text-xs text-gray-400 ml-1.5">({item.presents || 0}/{item.total_agents || 0})</span>
                            </span>
                            <span className="text-sm font-bold" style={{ color: '#4CAF50' }}>
                              {item.taux_presence || 0}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full transition-all duration-500"
                              style={{ width: `${item.taux_presence || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
