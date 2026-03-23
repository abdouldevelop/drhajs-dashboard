/**
 * Page DG - Statistiques par direction et site
 */

import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { dgApi } from '../../services/api';
import { useDGDate } from '../../contexts/DGDateContext';

export default function DGParDirection() {
  const { selectedDate, setSelectedDate } = useDGDate();
  const [directionsStats, setDirectionsStats] = useState([]);
  const [sitesStats, setSitesStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('direction'); // 'direction' ou 'site'

  useEffect(() => {
    loadStats();
    // Actualisation automatique chaque 30 secondes
    const interval = setInterval(() => {
      loadStatsSilent();
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractDirectionsStats = (response) => {
    if (!response) return [];
    if (response.par_direction && Array.isArray(response.par_direction)) return response.par_direction;
    if (response.data?.par_direction && Array.isArray(response.data.par_direction)) return response.data.par_direction;
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const extractSitesStats = (response) => {
    if (!response) return [];
    if (response.par_site && Array.isArray(response.par_site)) return response.par_site;
    if (response.data?.par_site && Array.isArray(response.data.par_site)) return response.data.par_site;
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  // Chargement silencieux (sans afficher le loading)
  const loadStatsSilent = async () => {
    try {
      const [directionsRes, sitesRes] = await Promise.all([
        dgApi.getStatsByDirectionByDate(selectedDate).catch(() => null),
        dgApi.getStatsBySiteByDate(selectedDate).catch(() => null)
      ]);

      setDirectionsStats(extractDirectionsStats(directionsRes));
      setSitesStats(extractSitesStats(sitesRes));
    } catch (err) {
      console.error(err);
    }
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [directionsRes, sitesRes] = await Promise.all([
        dgApi.getStatsByDirectionByDate(selectedDate).catch(() => null),
        dgApi.getStatsBySiteByDate(selectedDate).catch(() => null)
      ]);

      console.log('DG Directions response for date', selectedDate, ':', directionsRes);
      console.log('DG Sites response for date', selectedDate, ':', sitesRes);

      setDirectionsStats(extractDirectionsStats(directionsRes));
      setSitesStats(extractSitesStats(sitesRes));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  // Calculer le max pour l'échelle des graphiques
  const currentData = viewMode === 'direction' ? directionsStats : sitesStats;
  const maxAgents = Math.max(...currentData.map(d => d.total_agents || 0), 1);

  // Calculer les totaux pour les cartes de résumé
  const totalAgents = currentData.reduce((sum, item) => sum + (item.total_agents || 0), 0);
  const totalPresents = currentData.reduce((sum, item) => sum + (item.presents || 0), 0);
  const totalAbsents = currentData.reduce((sum, item) => sum + (item.absents || 0), 0);
  const tauxGlobal = totalAgents > 0 ? Math.round((totalPresents / totalAgents) * 100) : 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête simplifié */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 shadow-sm"
            />
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={loadStats}
              className="px-3 py-1 bg-red-100 hover:bg-red-200 rounded-lg text-sm font-medium transition-colors"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Cartes de résumé */}
        {!loading && currentData.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: 'rgba(73, 101, 90, 0.12)' }}>
                  {viewMode === 'direction' ? '🏢' : '📍'}
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{currentData.length}</p>
                  <p className="text-xs text-gray-500">{viewMode === 'direction' ? 'Directions' : 'Sites'}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: 'rgba(73, 101, 90, 0.12)' }}>
                  👥
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{totalAgents}</p>
                  <p className="text-xs text-gray-500">Total Agents</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg bg-green-50">
                  ✅
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{totalPresents}</p>
                  <p className="text-xs text-gray-500">Présents</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg bg-red-50">
                  ❌
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{totalAbsents}</p>
                  <p className="text-xs text-gray-500">Absents</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toggle Direction / Site */}
        <div className="bg-gray-100 p-1 rounded-xl inline-flex">
          <button
            onClick={() => setViewMode('direction')}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === 'direction'
                ? 'text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
            style={{ backgroundColor: viewMode === 'direction' ? '#49655a' : 'transparent' }}
          >
            Par Direction
          </button>
          <button
            onClick={() => setViewMode('site')}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === 'site'
                ? 'text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
            style={{ backgroundColor: viewMode === 'site' ? '#49655a' : 'transparent' }}
          >
            Par Site
          </button>
        </div>

        {/* Graphiques par direction ou site */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-3">
              <span className="text-xl">{viewMode === 'direction' ? '🏢' : '📍'}</span>
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                Répartition par {viewMode === 'direction' ? 'Direction' : 'Site'}
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 bg-green-50 px-2.5 py-1 rounded-full">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                <span className="text-green-700 font-medium">Présents</span>
              </span>
              <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-full">
                <span className="w-2.5 h-2.5 rounded-full bg-gray-400"></span>
                <span className="text-gray-600 font-medium">Absents</span>
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center gap-3 text-gray-500">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Chargement...
              </div>
            </div>
          ) : currentData.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <span className="text-4xl mb-3 block">📭</span>
              Aucune donnée disponible
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {currentData
                .sort((a, b) => (b.taux_presence || 0) - (a.taux_presence || 0))
                .map((item, index) => {
                const total = item.total_agents || 0;
                const presents = item.presents || 0;
                const absents = item.absents || 0;
                const tauxPresence = item.taux_presence || 0;
                const presentsWidth = total > 0 ? (presents / total) * 100 : 0;

                return (
                  <div
                    key={item.direction_code || item.site_code || index}
                    className="group p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                  >
                    {/* Label et stats */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{
                            backgroundColor: tauxPresence >= 80 ? '#4CAF50' : tauxPresence >= 50 ? '#f39323' : '#9ca3af'
                          }}
                        >
                          {index + 1}
                        </span>
                        <span className="font-medium text-gray-800">
                          {item.direction_nom || item.site_nom || '-'}
                        </span>
                        {/* <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                          {item.direction_code || item.site_code}
                        </span> */}
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500 flex items-center gap-1">
                          <span className="text-xs">👥</span> {total}
                        </span>
                        <span
                          className="font-bold px-2 py-0.5 rounded"
                          style={{
                            color: tauxPresence >= 80 ? '#4CAF50' : tauxPresence >= 50 ? '#f39323' : '#6b7280',
                            backgroundColor: tauxPresence >= 80 ? 'rgba(76, 175, 80, 0.1)' : tauxPresence >= 50 ? 'rgba(243, 147, 35, 0.1)' : 'rgba(107, 114, 128, 0.1)'
                          }}
                        >
                          {tauxPresence}%
                        </span>
                      </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="relative h-8 rounded-lg overflow-hidden shadow-inner">
                      {/* Barre grise (fond - absents) */}
                      <div className="absolute inset-0 bg-gradient-to-r from-gray-400 to-gray-300 flex items-center justify-end pr-3">
                        {absents > 0 && (
                          <span className="text-xs text-white font-semibold drop-shadow">{absents}</span>
                        )}
                      </div>
                      {/* Barre verte (présents - vient par dessus) */}
                      {presents > 0 && (
                        <div
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 to-green-400 transition-all duration-700 ease-out flex items-center"
                          style={{
                            width: `${presentsWidth}%`,
                            borderRadius: presentsWidth === 100 ? '0.5rem' : '0.5rem 0 0 0.5rem',
                            justifyContent: presentsWidth > 12 ? 'center' : 'flex-start',
                            paddingLeft: presentsWidth <= 12 ? '0.5rem' : undefined
                          }}
                        >
                          <span className="text-xs text-white font-semibold drop-shadow">{presents}/{total}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
