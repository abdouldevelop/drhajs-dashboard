/**
 * Page de suivi des tablettes (Admin)
 * Affiche le statut de synchronisation des tablettes avec un design avancé
 * Les tablettes en alerte (rouges) sont affichées en premier
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import { adminApi } from '../../services/api';
import { TABLET_SYNC_ALERT_THRESHOLD } from '../../utils/constants';

export default function TabletsPage() {
  const [tablets, setTablets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, alert, ok
  const [filterSite, setFilterSite] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid, list

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const tabletsRes = await adminApi.getTablettes();
      setTablets(tabletsRes.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTimeSinceSync = (lastSync) => {
    if (!lastSync) return 'Jamais';
    const diff = Date.now() - new Date(lastSync).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}j`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const isAlert = (lastSync) => {
    if (!lastSync) return true;
    const diff = Date.now() - new Date(lastSync).getTime();
    const hours = diff / (1000 * 60 * 60);
    return hours > TABLET_SYNC_ALERT_THRESHOLD;
  };

  const getSyncPercentage = (lastSync) => {
    if (!lastSync) return 0;
    const diff = Date.now() - new Date(lastSync).getTime();
    const hours = diff / (1000 * 60 * 60);
    // 100% si sync récente, diminue jusqu'à 0% à 48h
    const percentage = Math.max(0, 100 - (hours / 48) * 100);
    return Math.round(percentage);
  };

  // Extraire les sites uniques pour les filtres
  const sites = useMemo(() => {
    const uniqueSites = [...new Set(tablets.map(t => t.site).filter(Boolean))];
    return uniqueSites.sort();
  }, [tablets]);

  // Filtrer et trier les tablettes
  const filteredTablets = useMemo(() => {
    let result = [...tablets];

    // Filtre par recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(t =>
        t.nom?.toLowerCase().includes(term) ||
        t.code?.toLowerCase().includes(term) ||
        t.site?.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (filterStatus === 'alert') {
      result = result.filter(t => isAlert(t.derniere_sync));
    } else if (filterStatus === 'ok') {
      result = result.filter(t => !isAlert(t.derniere_sync));
    }

    // Filtre par site
    if (filterSite !== 'all') {
      result = result.filter(t => t.site === filterSite);
    }

    // Trier : alertes en premier, puis par date de sync la plus ancienne
    result.sort((a, b) => {
      const aIsAlert = isAlert(a.derniere_sync);
      const bIsAlert = isAlert(b.derniere_sync);

      if (aIsAlert && !bIsAlert) return -1;
      if (!aIsAlert && bIsAlert) return 1;

      if (!a.derniere_sync && !b.derniere_sync) return 0;
      if (!a.derniere_sync) return -1;
      if (!b.derniere_sync) return 1;

      return new Date(a.derniere_sync).getTime() - new Date(b.derniere_sync).getTime();
    });

    return result;
  }, [tablets, searchTerm, filterStatus, filterSite]);

  // Statistiques
  const stats = useMemo(() => {
    const total = tablets.length;
    const alertCount = tablets.filter(t => isAlert(t.derniere_sync)).length;
    const okCount = total - alertCount;
    return { total, alertCount, okCount };
  }, [tablets]);

  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterSite('all');
  };

  const TabletCard = ({ tablet }) => {
    const alert = isAlert(tablet.derniere_sync);
    const syncPercentage = getSyncPercentage(tablet.derniere_sync);

    return (
      <div className={`bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-lg ${
        alert ? 'border-red-300 shadow-red-100' : 'border-gray-100 hover:border-green-200'
      }`}>
        {/* Header avec statut */}
        <div className={`px-4 py-3 flex items-center justify-between ${
          alert ? 'bg-red-50' : 'bg-green-50'
        }`}>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${alert ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
            <span className={`text-sm font-medium ${alert ? 'text-red-700' : 'text-green-700'}`}>
              {alert ? 'Hors ligne' : 'En ligne'}
            </span>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${
            alert ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {getTimeSinceSync(tablet.derniere_sync)}
          </span>
        </div>

        {/* Corps de la carte */}
        <div className="p-4">
          {/* Icône tablette */}
          <div className="flex items-start gap-4">
            <div className={`w-16 h-20 rounded-lg flex items-center justify-center ${
              alert ? 'bg-red-100' : 'bg-gray-100'
            }`}>
              <svg className={`w-10 h-12 ${alert ? 'text-red-400' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V4C20 2.9 19.1 2 18 2ZM18 20H6V4H18V20ZM12 19C12.55 19 13 18.55 13 18C13 17.45 12.55 17 12 17C11.45 17 11 17.45 11 18C11 18.55 11.45 19 12 19Z"/>
              </svg>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{tablet.nom}</h3>
              <p className="text-sm font-mono text-gray-500 bg-gray-100 inline-block px-2 py-0.5 rounded mt-1">
                {tablet.code}
              </p>
            </div>
          </div>

          {/* Infos */}
          <div className="mt-4">
            <div className="flex items-center gap-2 text-sm">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-gray-600 truncate">{tablet.site || '-'}</span>
            </div>
          </div>

          {/* Barre de progression sync */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-500">Fraîcheur sync</span>
              <span className={alert ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                {syncPercentage}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  alert ? 'bg-red-500' : syncPercentage > 50 ? 'bg-green-500' : 'bg-yellow-500'
                }`}
                style={{ width: `${syncPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Dernière sync détaillée */}
          {tablet.derniere_sync && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                Dernière synchronisation
              </p>
              <p className="text-sm text-gray-600">
                {new Date(tablet.derniere_sync).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Suivi des tablettes
            </h1>
            <p className="text-gray-500 mt-1">
              État de synchronisation des tablettes de pointage
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Toggle vue */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
                title="Vue grille"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
                title="Vue liste"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
            </div>
            <button
              onClick={loadData}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Actualiser
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total tablettes</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{stats.okCount}</p>
              <p className="text-sm text-gray-500">En ligne</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{stats.alertCount}</p>
              <p className="text-sm text-gray-500">Hors ligne</p>
            </div>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Recherche */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher par nom, code, site..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Filtre statut */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500 whitespace-nowrap">Statut:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              >
                <option value="all">Tous</option>
                <option value="ok">En ligne</option>
                <option value="alert">Hors ligne</option>
              </select>
            </div>

            {/* Filtre site */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500 whitespace-nowrap">Site:</label>
              <select
                value={filterSite}
                onChange={(e) => setFilterSite(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              >
                <option value="all">Tous les sites</option>
                {sites.map(site => (
                  <option key={site} value={site}>{site}</option>
                ))}
              </select>
            </div>

            {/* Reset filtres */}
            {(searchTerm || filterStatus !== 'all' || filterSite !== 'all') && (
              <button
                onClick={resetFilters}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Réinitialiser
              </button>
            )}
          </div>

          {/* Résultats */}
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {filteredTablets.length} tablette(s) trouvée(s)
            </p>
          </div>
        </div>

        {/* Alerte globale si tablettes hors ligne */}
        {stats.alertCount > 0 && filterStatus !== 'ok' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-red-800">
                  {stats.alertCount} tablette(s) nécessitent une attention
                </h3>
                <p className="text-red-600 text-sm mt-1">
                  Ces tablettes n'ont pas synchronisé depuis plus de {TABLET_SYNC_ALERT_THRESHOLD} heures.
                  Vérifiez la connexion réseau ou l'état de l'appareil.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Liste des tablettes */}
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <div className="inline-block w-10 h-10 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500">Chargement des tablettes...</p>
          </div>
        ) : filteredTablets.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="mt-4 text-gray-500">Aucune tablette trouvée</p>
            {(searchTerm || filterStatus !== 'all' || filterSite !== 'all') && (
              <button
                onClick={resetFilters}
                className="mt-2 text-sm text-orange-600 hover:text-orange-700"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTablets.map((tablet) => (
              <TabletCard key={tablet.id} tablet={tablet} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Statut</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Tablette</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Code</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Site</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Dernière sync</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Fraîcheur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTablets.map((tablet) => {
                  const alert = isAlert(tablet.derniere_sync);
                  const syncPercentage = getSyncPercentage(tablet.derniere_sync);
                  return (
                    <tr key={tablet.id} className={`hover:bg-gray-50 ${alert ? 'bg-red-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className={`w-3 h-3 rounded-full ${alert ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-medium ${alert ? 'text-red-700' : ''}`}>{tablet.nom}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{tablet.code}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{tablet.site || '-'}</td>
                      <td className="px-4 py-3">
                        <div className={alert ? 'text-red-600 font-medium' : 'text-gray-600'}>
                          {getTimeSinceSync(tablet.derniere_sync)}
                        </div>
                        {tablet.derniere_sync && (
                          <div className="text-xs text-gray-400">
                            {new Date(tablet.derniere_sync).toLocaleString('fr-FR')}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                alert ? 'bg-red-500' : syncPercentage > 50 ? 'bg-green-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${syncPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500">{syncPercentage}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
