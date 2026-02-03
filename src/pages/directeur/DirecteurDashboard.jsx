/**
 * Dashboard Directeur
 * Statistiques et listes pour sa direction uniquement
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import PeriodSelector from '../../components/common/PeriodSelector';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../utils/constants';
import { directeurApi } from '../../services/api';

export default function DirecteurDashboard() {
  const { user } = useAuth();
  const [periode, setPeriode] = useState('jour');
  const [dateParams, setDateParams] = useState({
    date: new Date().toISOString().split('T')[0]
  });
  const [stats, setStats] = useState(null);
  const [recentAgents, setRecentAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, [periode, dateParams]);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = { periode, ...dateParams };

      const [statsRes, agentsRes] = await Promise.all([
        directeurApi.getStats(params),
        directeurApi.getAgents(dateParams.date || new Date().toISOString().split('T')[0])
      ]);

      setStats(statsRes.data?.stats || statsRes.data);
      setRecentAgents(agentsRes.data?.slice(0, 10) || []);
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (newPeriode, newParams) => {
    setPeriode(newPeriode);
    setDateParams(newParams);
  };

  const quickActions = [
    {
      title: 'Agents',
      icon: '👥',
      count: stats?.total_agents || 0,
      path: ROUTES.DIRECTEUR_AGENTS,
      color: '#49655a'
    },
    {
      title: 'Absents',
      icon: '❌',
      count: stats?.absents || 0,
      path: ROUTES.DIRECTEUR_ABSENTS,
      color: '#c62828'
    },
    {
      title: 'Retards',
      icon: '⏰',
      count: stats?.retards || 0,
      path: ROUTES.DIRECTEUR_RETARDS,
      color: '#f39323'
    },
    {
      title: 'Justificatifs',
      icon: '📄',
      path: ROUTES.DIRECTEUR_JUSTIFICATIFS,
      color: '#2196F3'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Ma Direction
            </h1>
            {user?.direction && (
              <p className="text-gray-500 mt-1">
                {user.direction.nom} ({user.direction.code})
              </p>
            )}
          </div>
          <PeriodSelector
            value={periode}
            onChange={handlePeriodChange}
          />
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

        {/* Statistiques */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : stats && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Effectif"
                value={stats.total_agents || 0}
                icon="👥"
                color="#49655a"
              />
              <StatCard
                title="Présents"
                value={stats.presents || 0}
                icon="✅"
                color="#4CAF50"
              />
              <StatCard
                title="Absents"
                value={stats.absents || 0}
                icon="❌"
                color="#c62828"
              />
              <StatCard
                title="Retards"
                value={stats.retards || 0}
                icon="⏰"
                color="#f39323"
              />
            </div>

            {/* Statistiques supplémentaires */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StatCard
                title="Moyenne heures"
                value={stats.moyenne_heures != null ? `${Number(stats.moyenne_heures).toFixed(1)}h` : '-'}
                icon="📊"
                color="#9C27B0"
              />
              <StatCard
                title="Total heures"
                value={stats.total_heures != null ? `${Number(stats.total_heures).toFixed(0)}h` : '-'}
                icon="⏱️"
                color="#607D8B"
              />
            </div>
          </>
        )}

        {/* Actions rapides */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{action.icon}</span>
                <div>
                  <span className="block font-medium text-gray-700">{action.title}</span>
                  {action.count !== undefined && (
                    <span
                      className="text-lg font-bold"
                      style={{ color: action.color }}
                    >
                      {action.count}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Liste des agents récents */}
        {recentAgents.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                Agents de la direction
              </h2>
              <button
                onClick={() => navigate(ROUTES.DIRECTEUR_AGENTS)}
                className="text-sm font-medium hover:underline"
                style={{ color: '#f39323' }}
              >
                Voir tous →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                      Agent
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                      Matricule
                    </th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
                      Arrivée
                    </th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
                      Départ
                    </th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentAgents.map((agent, index) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/directeur/agent/${agent.matricule}`)}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900">
                          {agent.nom_complet}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {agent.matricule}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-green-600 font-medium">
                          {agent.arrivee || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-red-600 font-medium">
                          {agent.depart || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            agent.statut_journee === 'TERMINE'
                              ? 'bg-green-100 text-green-800'
                              : agent.statut_journee === 'EN COURS'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {agent.statut_journee || 'N/A'}
                        </span>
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
