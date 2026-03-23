/**
 * Dashboard Administrateur
 * Vue d'ensemble avec statistiques et accès rapide aux fonctionnalités admin
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { ROUTES, TABLET_SYNC_ALERT_THRESHOLD } from '../../utils/constants';
import { adminApi } from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    directions: 0,
    motifs: 0,
    tabletsAlert: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Charger les statistiques en parallèle
      const [usersRes, directionsRes, motifsRes, tabletsRes] = await Promise.all([
        adminApi.getUsers().catch(() => ({ data: [] })),
        adminApi.getDirections().catch(() => ({ data: [] })),
        adminApi.getMotifs().catch(() => ({ data: [] })),
        adminApi.getTablettesAlertes().catch(() => ({ data: [] }))
      ]);

      setStats({
        users: usersRes.count || usersRes.data?.length || 0,
        directions: directionsRes.count || directionsRes.data?.length || 0,
        motifs: motifsRes.count || motifsRes.data?.length || 0,
        tabletsAlert: tabletsRes.count || tabletsRes.data?.length || 0
      });
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const quickLinks = [
    {
      title: 'Utilisateurs',
      description: 'Gérer les comptes utilisateurs',
      icon: '👥',
      path: ROUTES.ADMIN_USERS,
      color: '#49655a'
    },
    {
      title: 'Directions',
      description: 'Gérer les directions',
      icon: '🏢',
      path: ROUTES.ADMIN_DIRECTIONS,
      color: '#2196F3'
    },
    {
      title: 'Motifs',
      description: 'Gérer les motifs de justification',
      icon: '📋',
      path: ROUTES.ADMIN_MOTIFS,
      color: '#9C27B0'
    },
    {
      title: 'Tablettes',
      description: 'Suivi des synchronisations',
      icon: '📱',
      path: ROUTES.ADMIN_TABLETS,
      color: stats.tabletsAlert > 0 ? '#c62828' : '#4CAF50'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Titre */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Administration
          </h1>
          <p className="text-gray-500 mt-1">
            Gestion des utilisateurs, directions et paramètres système
          </p>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Utilisateurs"
            value={loading ? '...' : stats.users}
            icon="👥"
            color="#49655a"
          />
          <StatCard
            title="Directions"
            value={loading ? '...' : stats.directions}
            icon="🏢"
            color="#2196F3"
          />
          <StatCard
            title="Motifs"
            value={loading ? '...' : stats.motifs}
            icon="📋"
            color="#9C27B0"
          />
          <StatCard
            title="Alertes Tablettes"
            value={loading ? '...' : stats.tabletsAlert}
            icon="⚠️"
            color={stats.tabletsAlert > 0 ? '#c62828' : '#4CAF50'}
            subtitle={stats.tabletsAlert > 0 ? `> ${TABLET_SYNC_ALERT_THRESHOLD}h sans sync` : 'Tout est OK'}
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

        {/* Accès rapide */}
        <div>
          <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
            Accès rapide
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all text-left group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${link.color}15` }}
                  >
                    {link.icon}
                  </div>
                  <div className="flex-1">
                    <h3
                      className="font-semibold group-hover:underline"
                      style={{ color: link.color }}
                    >
                      {link.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {link.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Alerte tablettes si nécessaire */}
        {stats.tabletsAlert > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="font-semibold text-red-800">
                  Attention : {stats.tabletsAlert} tablette(s) non synchronisée(s)
                </h3>
                <p className="text-red-600 text-sm mt-1">
                  Ces tablettes n'ont pas synchronisé leurs données depuis plus de {TABLET_SYNC_ALERT_THRESHOLD} heures.
                </p>
                <button
                  onClick={() => navigate(ROUTES.ADMIN_TABLETS)}
                  className="mt-2 text-sm font-medium text-red-700 underline hover:no-underline"
                >
                  Voir les détails →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
