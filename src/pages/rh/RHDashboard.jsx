/**
 * Dashboard RH
 * Vue d'ensemble avec accès aux statistiques et listes détaillées
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { ROUTES } from '../../utils/constants';
import { rhApi } from '../../services/api';
import { extractArray, extractObject } from '../../utils/dataExtractor';

export default function RHDashboard() {
  const [stats, setStats] = useState(null);
  const [directionsStats, setDirectionsStats] = useState([]);
  const [sitesStats, setSitesStats] = useState([]);
  const [presents, setPresents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [directionsExpanded, setDirectionsExpanded] = useState(false); // Fermée par défaut
  const [top5Expanded, setTop5Expanded] = useState(true);
  const [repartitionView, setRepartitionView] = useState('directions'); // 'directions' ou 'sites'
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 30000); // Rafraîchir toutes les 30s
    return () => clearInterval(interval);
  }, [selectedDate]);

  // Fonction utilitaire pour extraire les données de la réponse API (legacy - utilise les fonctions du module)
  const extractData = (response, isArray = true) => {
    if (isArray) {
      return extractArray(response);
    } else {
      return extractObject(response, 'stats');
    }
  };

  const loadDashboard = async () => {
    try {
      setError(null);

      // Charger les stats globales, par direction, par site et les agents du jour
      const [statsRes, directionsRes, sitesRes, agentsRes] = await Promise.all([
        rhApi.getGlobalStats(selectedDate).catch(err => {
          console.error('❌ Error getGlobalStats:', err);
          return null;
        }),
        rhApi.getStatsByDirection(selectedDate).catch(err => {
          console.error('❌ Error getStatsByDirection:', err);
          return null;
        }),
        rhApi.getStatsBySite(selectedDate).catch(err => {
          console.error('❌ Error getStatsBySite:', err);
          return null;
        }),
        rhApi.getAgents({ date: selectedDate }).catch(err => {
          console.error('❌ Error getAgents:', err);
          return null;
        })
      ]);

      // Extraire les statistiques
      const extractedStats = extractData(statsRes, false);

      if (!extractedStats || Object.keys(extractedStats).length === 0) {
        setError('Aucune donnée de statistiques disponible.');
      }
      setStats(extractedStats);

      // Extraire les stats par direction
      // Format spécial: directions.data.par_direction
      let extractedDirections = [];
      if (directionsRes) {
        if (directionsRes.par_direction && Array.isArray(directionsRes.par_direction)) {
          extractedDirections = directionsRes.par_direction;
        } else if (directionsRes.directions?.data?.par_direction) {
          extractedDirections = directionsRes.directions.data.par_direction;
        } else if (directionsRes.data?.par_direction) {
          extractedDirections = directionsRes.data.par_direction;
        } else if (Array.isArray(directionsRes)) {
          extractedDirections = directionsRes;
        } else if (Array.isArray(directionsRes.data)) {
          extractedDirections = directionsRes.data;
        } else {
          extractedDirections = extractArray(directionsRes, 'directions');
        }
      }

      // S'assurer que chaque direction a bien les champs nécessaires
      extractedDirections = extractedDirections.map(dir => ({
        direction_id: dir.direction_id || dir.id,
        direction_code: dir.direction_code || dir.code || 'N/A',
        direction_nom: dir.direction_nom || dir.nom || 'Sans nom',
        total_agents: dir.total_agents || dir.effectif || 0,
        presents: dir.presents || 0,
        absents: dir.absents || (dir.total_agents - dir.presents) || 0,
        taux_presence: dir.taux_presence || dir.taux ||
                      (dir.total_agents > 0 ? Math.round((dir.presents / dir.total_agents) * 100) : 0)
      }));

      setDirectionsStats(extractedDirections);

      // Extraire les stats par site
      let extractedSites = [];
      if (sitesRes) {
        if (sitesRes.par_site && Array.isArray(sitesRes.par_site)) {
          extractedSites = sitesRes.par_site;
        } else if (sitesRes.data?.par_site && Array.isArray(sitesRes.data.par_site)) {
          extractedSites = sitesRes.data.par_site;
        } else if (Array.isArray(sitesRes)) {
          extractedSites = sitesRes;
        } else if (Array.isArray(sitesRes.data)) {
          extractedSites = sitesRes.data;
        }
      }

      extractedSites = extractedSites.map(site => ({
        site_id: site.site_id || site.id,
        site_code: site.site_code || site.code || 'N/A',
        site_nom: site.site_nom || site.nom || 'Sans nom',
        total_agents: site.total_agents || site.effectif || 0,
        presents: site.presents || 0,
        absents: site.absents || (site.total_agents - site.presents) || 0,
        taux_presence: site.taux_presence || site.taux ||
                      (site.total_agents > 0 ? Math.round((site.presents / site.total_agents) * 100) : 0)
      }));

      setSitesStats(extractedSites);

      // Extraire les agents présents
      const agentsPresentsToday = extractData(agentsRes, true);
      setPresents(agentsPresentsToday);
    } catch (err) {
      console.error('❌ Dashboard error:', err);
      setError(`Erreur lors du chargement: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Retards',
      icon: '⏰',
      count: stats?.retards || 0,
      path: ROUTES.RH_RETARDS,
      color: '#f39323'
    },
    {
      title: 'Justificatifs',
      icon: '📄',
      count: stats?.justificatifs_en_attente || 0,
      path: ROUTES.RH_JUSTIFICATIFS,
      color: '#2196F3',
      highlight: true
    },
    {
      title: 'Missions',
      icon: '✈️🚗',
      count: stats?.en_mission || 0,
      path: ROUTES.RH_MISSIONS,
      color: '#9C27B0'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Tableau de bord DRHAJS
            </h1>
            <p className="text-gray-500 mt-1">
              Suivi des présences et gestion des justificatifs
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
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">{error}</p>
              <button
                onClick={loadDashboard}
                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors shrink-0"
              >
                Réessayer
              </button>
            </div>
          </div>
        )}

        {/* Avertissement si les stats sont vides */}
        {!loading && !error && stats && (stats.total_agents === 0 || stats.total_agents === undefined) && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
            Aucune donnée trouvée pour le {new Date(selectedDate).toLocaleDateString('fr-FR')}.
          </div>
        )}

        {/* Statistiques principales */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          </div>
        )}

        {/* Actions rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className={`bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-all text-left ${
                action.highlight && action.count > 0 ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{action.icon}</span>
                  <span className="font-medium text-gray-700">{action.title}</span>
                </div>
                <span
                  className="text-xl font-bold"
                  style={{ color: action.color }}
                >
                  {action.count}
                </span>
              </div>
              {action.subtitle && (
                <p className="text-xs text-gray-500 mt-2">{action.subtitle}</p>
              )}
              {action.highlight && action.count > 0 && (
                <p className="text-xs text-blue-600 mt-2">
                  {action.count} en attente de validation
                </p>
              )}
            </button>
          ))}
        </div>

        {/* Statistiques par direction et par site */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                  Répartition
                </h2>
                <button
                  onClick={() => setDirectionsExpanded(!directionsExpanded)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title={directionsExpanded ? "Replier" : "Déplier"}
                >
                  {directionsExpanded ? '▼' : '▶'}
                </button>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span> Présents
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span> Absents
                </span>
              </div>
            </div>

            {/* Onglets Direction / Site */}
            {directionsExpanded && (
              <div className="flex gap-2">
                <button
                  onClick={() => setRepartitionView('directions')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    repartitionView === 'directions'
                      ? 'text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  style={repartitionView === 'directions' ? { backgroundColor: '#49655a' } : {}}
                >
                  Par Direction ({directionsStats.length})
                </button>
                <button
                  onClick={() => setRepartitionView('sites')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    repartitionView === 'sites'
                      ? 'text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  style={repartitionView === 'sites' ? { backgroundColor: '#49655a' } : {}}
                >
                  Par Site ({sitesStats.length})
                </button>
              </div>
            )}
          </div>

          {directionsExpanded && (
            loading ? (
              <div className="p-8 text-center text-gray-500">Chargement...</div>
            ) : (repartitionView === 'directions' ? directionsStats : sitesStats).length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                Aucune donnée disponible pour les {repartitionView === 'directions' ? 'directions' : 'sites'}
              </div>
            ) : (
              <div className="p-5 space-y-4">
              {[...(repartitionView === 'directions' ? directionsStats : sitesStats)]
                .sort((a, b) => (b.taux_presence || 0) - (a.taux_presence || 0))
                .map((item, index) => {
                const total = item.total_agents || item.effectif || 0;
                const presents = item.presents || 0;
                const absents = item.absents || 0;
                const tauxPresence = item.taux_presence || item.taux || 0;
                const presentsWidth = total > 0 ? (presents / total) * 100 : 0;

                const nom = repartitionView === 'directions'
                  ? (item.direction_nom || item.nom || '-')
                  : (item.site_nom || item.nom || '-');
                const code = repartitionView === 'directions'
                  ? (item.direction_code || item.code)
                  : (item.site_code || item.code);
                const id = repartitionView === 'directions'
                  ? (item.direction_id || item.id)
                  : (item.site_id || item.id);

                return (
                  <div
                    key={id || index}
                    className="group p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                  >
                    {/* Label et stats */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{
                            backgroundColor: tauxPresence >= 80 ? '#4CAF50' : tauxPresence >= 50 ? '#f39323' : '#c62828'
                          }}
                        >
                          {index + 1}
                        </span>
                        <span className="font-medium text-gray-800">
                          {nom}
                        </span>
                        {/* <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                          {code}
                        </span> */}
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500 flex items-center gap-1">
                          <span className="text-xs">👥</span> {total}
                        </span>
                        <span
                          className="font-bold px-2 py-0.5 rounded"
                          style={{
                            color: tauxPresence >= 80 ? '#4CAF50' : tauxPresence >= 50 ? '#f39323' : '#c62828',
                            backgroundColor: tauxPresence >= 80 ? 'rgba(76, 175, 80, 0.1)' : tauxPresence >= 50 ? 'rgba(243, 147, 35, 0.1)' : 'rgba(198, 40, 40, 0.1)'
                          }}
                        >
                          {tauxPresence}%
                        </span>
                      </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="relative h-8 rounded-lg overflow-hidden shadow-inner">
                      {/* Barre rouge (fond - absents) */}
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-400 flex items-center justify-end pr-3">
                        {absents > 0 && (
                          <span className="text-xs text-white font-semibold drop-shadow">{absents}</span>
                        )}
                      </div>
                      {/* Barre verte (présents) */}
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
                          <span className="text-xs text-white font-semibold drop-shadow">{presents}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
            )
          )}
        </div>

        {/* Graphiques globaux */}
        {stats && stats.total_agents > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Donut Chart Présence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Répartition Présence/Absence
              </h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  {/* SVG Donut */}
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
                      strokeDasharray={`${((stats.presents || 0) / stats.total_agents) * 251.2} 251.2`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  {/* Centre */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: '#49655a' }}>
                      {stats.taux_presence || 0}%
                    </span>
                    <span className="text-xs text-gray-500">Présence</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span className="text-sm text-gray-600">Présents: {stats.presents || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-200"></span>
                  <span className="text-sm text-gray-600">Absents: {stats.absents || 0}</span>
                </div>
              </div>
            </div>

            {/* Top 5 par taux de présence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <h3 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                  Top 5 - {repartitionView === 'directions' ? 'Directions' : 'Sites'}
                </h3>
                <button
                  onClick={() => setTop5Expanded(!top5Expanded)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title={top5Expanded ? "Replier" : "Déplier"}
                >
                  {top5Expanded ? '▼' : '▶'}
                </button>
              </div>
              {top5Expanded && (
                <div className="space-y-3">
                {[...(repartitionView === 'directions' ? directionsStats : sitesStats)]
                  .sort((a, b) => (b.taux_presence || b.taux || 0) - (a.taux_presence || a.taux || 0))
                  .slice(0, 5)
                  .map((item, index) => {
                    const nom = repartitionView === 'directions'
                      ? (item.direction_nom || item.nom)
                      : (item.site_nom || item.nom);
                    const id = repartitionView === 'directions'
                      ? (item.direction_id || item.id)
                      : (item.site_id || item.id);

                    return (
                      <div key={id || index} className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#49655a' }}
                        >
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">
                              {nom}
                            </span>
                            <span className="text-sm font-bold" style={{ color: '#4CAF50' }}>
                              {item.taux_presence || item.taux || 0}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full transition-all duration-500"
                              style={{ width: `${item.taux_presence || item.taux || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
