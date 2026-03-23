/**
 * Dashboard Directeur
 * Statistiques et listes pour sa direction uniquement
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../utils/constants';
import { directeurApi } from '../../services/api';
import { formatDuration } from '../../utils/formatDuration';

export default function DirecteurDashboard() {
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
        directeurApi.getStats({ date: selectedDate }),
        directeurApi.getAgents(selectedDate),
        directeurApi.getJustificatifs().catch(() => null)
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
      count: justificatifsCount,
      path: ROUTES.DIRECTEUR_JUSTIFICATIFS,
      color: '#2196F3',
      highlight: justificatifsCount > 0
    },
    {
      title: 'Missions',
      icon: '✈️',
      count: stats?.en_mission || 0,
      path: ROUTES.DIRECTEUR_MISSIONS,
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
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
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

        {/* Graphiques */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        ) : stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donut Chart Présence/Absence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Répartition Présence/Absence
              </h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                    <circle
                      cx="50" cy="50" r="40" fill="none" stroke="#4CAF50" strokeWidth="20"
                      strokeDasharray={`${stats.total_agents ? ((stats.presents || 0) / stats.total_agents) * 251.2 : 0} 251.2`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: '#49655a' }}>
                      {stats.taux_presence || (stats.total_agents ? Math.round((stats.presents || 0) / stats.total_agents * 100) : 0)}%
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

            {/* Top 10 agents les plus présents */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Top 10 - Agents les plus présents
              </h3>
              <div className="space-y-3">
                {(stats.top_presents || recentAgents.filter(a =>
                  a.statut_journee === 'TERMINE' || a.statut_journee === 'PRESENT' || a.arrivee
                )).slice(0, 10).map((agent, index) => {
                  const taux = agent.taux_presence || 0;
                  const colors = ['#f39323', '#f39323', '#f39323', '#49655a', '#49655a', '#49655a', '#49655a', '#49655a', '#49655a', '#49655a'];
                  return (
                    <div key={agent.matricule || index} className="flex items-center gap-3">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: colors[index] || '#49655a' }}
                      >
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700 truncate">
                            {agent.nom_complet || `${agent.nom || ''} ${agent.prenom || ''}`}
                          </span>
                          <span className="text-sm font-bold ml-2" style={{ color: '#49655a' }}>
                            {taux}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full transition-all duration-1000"
                            style={{ width: `${taux}%`, backgroundColor: colors[index] || '#49655a' }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
                {(!stats.top_presents && recentAgents.filter(a =>
                  a.statut_journee === 'TERMINE' || a.statut_journee === 'PRESENT' || a.arrivee
                ).length === 0) && (
                  <p className="text-sm text-gray-500 text-center py-4">Aucune donnée disponible</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Stats Heures Direction */}
        {stats && (stats.total_heures_travaillees > 0 || stats.total_heures_sup > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <p className="text-sm text-gray-500">Heures travaillees</p>
              <p className="text-2xl font-bold" style={{ color: '#49655a' }}>
                {formatDuration(stats.total_heures_travaillees)}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <p className="text-sm text-gray-500">Heures supplementaires</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatDuration(stats.total_heures_sup)}
              </p>
              <p className="text-xs text-gray-400">{stats.nb_jours_heures_sup || 0} agent-jours</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <p className="text-sm text-gray-500">Heures de retard</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatDuration(stats.total_heures_retard)}
              </p>
            </div>
          </div>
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
                      onClick={() => navigate(`/directeur/agent/${agent.matricule}`)}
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
