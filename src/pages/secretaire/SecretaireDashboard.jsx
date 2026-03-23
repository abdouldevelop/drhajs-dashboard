/**
 * Dashboard Secrétaire
 * Vue similaire au Directeur mais avec permissions de soumission uniquement
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../utils/constants';
import { secretaireApi } from '../../services/api';

export default function SecretaireDashboard() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState(null);
  const [recentAgents, setRecentAgents] = useState([]);
  const [justificatifsCount, setJustificatifsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, [selectedDate]);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, agentsRes, justificatifsRes] = await Promise.all([
        secretaireApi.getStats({ date: selectedDate }),
        secretaireApi.getAgents(selectedDate),
        secretaireApi.getJustificatifs().catch(() => null)
      ]);

      setStats(statsRes.data?.stats || statsRes.data);
      setRecentAgents(agentsRes.data?.slice(0, 10) || []);

      // Compter les justificatifs en attente
      if (justificatifsRes) {
        const justList = Array.isArray(justificatifsRes) ? justificatifsRes :
                        Array.isArray(justificatifsRes.data) ? justificatifsRes.data : [];
        const enAttente = justList.filter(j => j.statut === 'en_attente' || j.status === 'en_attente');
        setJustificatifsCount(enAttente.length);
      }
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Absents',
      icon: '❌',
      count: stats?.absents || 0,
      path: ROUTES.SECRETAIRE_ABSENTS,
      color: '#c62828'
    },
    {
      title: 'Retards',
      icon: '⏰',
      count: stats?.retards || 0,
      path: ROUTES.SECRETAIRE_RETARDS,
      color: '#f39323'
    },
    {
      title: 'Justificatifs',
      icon: '📄',
      count: justificatifsCount,
      path: ROUTES.SECRETAIRE_JUSTIFICATIFS,
      color: '#2196F3',
      highlight: justificatifsCount > 0
    },
    {
      title: 'Missions',
      icon: '✈️',
      count: stats?.en_mission || 0,
      path: ROUTES.SECRETAIRE_MISSIONS,
      color: '#49655a'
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
          <input
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
                title="Total Agent"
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
          </>
        )}

        {/* Actions rapides */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className={`bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-all text-left ${
                action.highlight ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-100'
              }`}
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
                onClick={() => navigate(ROUTES.SECRETAIRE_AGENTS)}
                className="text-sm font-medium hover:underline"
                style={{ color: '#f39323' }}
              >
                Voir tous →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: '#49655a' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Agent</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Matricule</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Arrivée</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Départ</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAgents.map((agent, index) => (
                    <tr
                      key={index}
                      className={`border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                      onClick={() => navigate(`/secretaire/agent/${agent.matricule}`)}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{agent.matricule}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-sm font-medium ${agent.arrivee ? 'text-green-600' : 'text-gray-400'}`}>{agent.arrivee || '-'}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-sm font-medium ${agent.depart ? 'text-red-600' : 'text-gray-400'}`}>{agent.depart || '-'}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block min-w-[70px] px-2 py-0.5 rounded text-xs font-bold text-center ${
                          agent.statut_journee === 'TERMINE' ? 'bg-green-50 text-green-700' :
                          agent.statut_journee === 'PRESENT' ? 'bg-blue-50 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>{agent.statut_journee || 'N/A'}</span>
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
