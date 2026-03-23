/**
 * Dashboard Vigile - Enhanced
 * Stats banner, heures travaillees par agent, refresh 15s, badge LIVE, notifications
 */

import { useState, useEffect, useRef, Component } from 'react';
import Layout from '../../components/Layout';
import { vigileApi } from '../../services/api';
import { API_BASE_URL } from '../../utils/constants';
import { formatDuration } from '../../utils/formatDuration';

class VigileErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('VigileErrorBoundary:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Erreur de rendu</h2>
          <pre className="text-sm text-red-500 bg-red-50 p-4 rounded-lg overflow-auto">{this.state.error.toString()}</pre>
          <button onClick={() => { this.setState({ error: null }); window.location.reload(); }} className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg">Recharger</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Composant photo qui charge via fetch (contourne Cross-Origin-Resource-Policy: same-origin)
function AgentPhoto({ url, alt, className, fallback }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    if (!url) { setSrc(null); return; }
    let objectUrl = null;
    fetch(url)
      .then(r => r.ok ? r.blob() : null)
      .then(blob => {
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setSrc(objectUrl);
        }
      })
      .catch(() => setSrc(null));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);

  if (!src) return fallback;
  return (
    <>
      <img
        src={src}
        alt={alt}
        className={className}
        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
      />
      {fallback}
    </>
  );
}

export default function VigileDashboard() {
  const [site, setSite] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [siteStats, setSiteStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [newArrivals, setNewArrivals] = useState(new Set());
  const prevPointagesRef = useRef([]);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboardSilent, 1000);

    // Pause le refresh quand l'onglet est masqué
    const handleVisibility = () => {
      if (!document.hidden) loadDashboardSilent();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [selectedDate]);

  // Clear new arrival flash after 5s
  useEffect(() => {
    if (newArrivals.size > 0) {
      const timeout = setTimeout(() => setNewArrivals(new Set()), 5000);
      return () => clearTimeout(timeout);
    }
  }, [newArrivals]);

  const extractData = (response, isArray = true) => {
    if (!response) return isArray ? [] : null;
    if (isArray) {
      if (Array.isArray(response)) return response;
      if (Array.isArray(response.data)) return response.data;
      if (response.pointages && Array.isArray(response.pointages)) return response.pointages;
      if (response.agents && Array.isArray(response.agents)) return response.agents;
      return [];
    } else {
      if (response.data && typeof response.data === 'object') return response.data;
      if (response.site && typeof response.site === 'object') return response.site;
      if (typeof response === 'object' && !Array.isArray(response)) return response;
      return null;
    }
  };

  const loadDashboard = async () => {
    try {
      setError(null);

      const [siteRes, pointagesRes, statsRes] = await Promise.all([
        vigileApi.getMonSite().catch(() => null),
        vigileApi.getPointages(selectedDate).catch(() => null),
        vigileApi.getStats(selectedDate).catch(() => null)
      ]);

      const extractedPointages = extractData(pointagesRes, true);
      setSite(extractData(siteRes, false));
      setPointages(extractedPointages);
      setSiteStats(extractData(statsRes, false));
      setLastUpdate(new Date());
      prevPointagesRef.current = extractedPointages;
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Erreur lors du chargement des donnees');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardSilent = async () => {
    // Skip si onglet masqué ou requête déjà en cours
    if (document.hidden || isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      const [pointagesRes, statsRes] = await Promise.all([
        vigileApi.getPointages(selectedDate).catch(() => null),
        vigileApi.getStats(selectedDate).catch(() => null)
      ]);

      const extractedPointages = extractData(pointagesRes, true);

      // Detect new arrivals
      const prevMatricules = new Set(prevPointagesRef.current.map(p => p.matricule));
      const newOnes = new Set();
      extractedPointages.forEach(p => {
        if (!prevMatricules.has(p.matricule)) {
          newOnes.add(p.matricule);
        }
      });
      if (newOnes.size > 0) setNewArrivals(newOnes);

      setPointages(extractedPointages);
      setSiteStats(extractData(statsRes, false));
      setLastUpdate(new Date());
      prevPointagesRef.current = extractedPointages;
    } catch (err) {
      console.error('Silent refresh error:', err);
    } finally {
      isFetchingRef.current = false;
    }
  };

  // Filter pointages
  const filteredPointages = pointages.filter(p => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const nomComplet = p.nom_complet || `${p.prenom || ''} ${p.nom || ''}`.trim();
    return (
      nomComplet.toLowerCase().includes(query) ||
      (p.matricule || '').toLowerCase().includes(query)
    );
  });

  // Stats derived
  const statsPresents = siteStats?.presents || pointages.length;
  const statsAbsents = siteStats?.absents || 0;
  const statsRetards = (typeof siteStats?.retards === 'object' ? siteStats.retards.total : siteStats?.retards) || pointages.filter(p => p.retard === 'Oui' || p.en_retard === true || p.is_retard === true).length;
  const statsTotal = siteStats?.effectif_total || siteStats?.total_agents || (statsPresents + statsAbsents);

  // Get hours color
  const getHoursColor = (h) => {
    const hours = parseFloat(h);
    if (isNaN(hours)) return 'text-gray-400';
    if (hours >= 8) return 'text-green-600';
    if (hours >= 6) return 'text-orange-600';
    return 'text-red-600';
  };

  const getHoursBg = (h) => {
    const hours = parseFloat(h);
    if (isNaN(hours)) return 'bg-gray-50';
    if (hours >= 8) return 'bg-green-50';
    if (hours >= 6) return 'bg-orange-50';
    return 'bg-red-50';
  };

  return (
    <Layout>
      <VigileErrorBoundary>
      <div className="space-y-6">
        {/* Header with LIVE badge */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: '#49655a' }}>
                Pointages du site
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  EN DIRECT
                </span>
              </h1>
              {site && (
                <p className="text-gray-500 mt-1">
                  {site.nom || site.site_nom || 'Site'} ({site.code || site.site_code || ''})
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">
              Actualisation en direct
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <button
              onClick={loadDashboard}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Actualiser"
            >
              &#128260;
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
            <button onClick={loadDashboard} className="ml-4 underline hover:no-underline">Reessayer</button>
          </div>
        )}

        {/* Stats Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center">
            <p className="text-3xl font-bold" style={{ color: '#49655a' }}>{statsTotal}</p>
            <p className="text-sm text-gray-500 mt-1">Total Agents</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-green-200 p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{statsPresents}</p>
            <p className="text-sm text-gray-500 mt-1">Presents</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{statsAbsents}</p>
            <p className="text-sm text-gray-500 mt-1">Absents</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-orange-200 p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">{statsRetards}</p>
            <p className="text-sm text-gray-500 mt-1">Retards</p>
          </div>
        </div>

        {/* Search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
            Pointages du jour ({filteredPointages.length})
          </h2>
          <input
            type="text"
            placeholder="Rechercher un agent..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-full sm:w-72"
          />
        </div>

        {/* Pointages cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
              </div>
            ))}
          </div>
        ) : filteredPointages.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-500 shadow-sm">
            {searchQuery ? 'Aucun resultat pour cette recherche' : 'Aucun pointage enregistre'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPointages.map((pointage, index) => {
              const isRetard = pointage.retard === 'Oui' || pointage.en_retard === true || pointage.is_retard === true;
              const isPresent = pointage.arrivee || pointage.premiere_entree || pointage.heure_entree;
              const rawPhoto = pointage.photo || pointage.photo_url || pointage.avatar;
              const photoUrl = rawPhoto ? (rawPhoto.startsWith('http') ? rawPhoto : `${API_BASE_URL}${rawPhoto}`) : null;
              const isNew = newArrivals.has(pointage.matricule);
              const totalH = pointage.total_heures;

              return (
                <div
                  key={pointage.matricule || index}
                  className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all hover:shadow-lg ${
                    isNew ? 'border-yellow-400 ring-2 ring-yellow-200 animate-pulse' :
                    isRetard ? 'border-orange-400' : isPresent ? 'border-green-400' : 'border-gray-200'
                  }`}
                >
                  {/* New arrival badge */}
                  {isNew && (
                    <div className="text-center mb-2">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">
                        Nouvelle arrivee
                      </span>
                    </div>
                  )}

                  {/* Photo */}
                  <div className="relative mb-4">
                    <AgentPhoto
                      url={photoUrl}
                      alt={pointage.nom_complet || pointage.nom}
                      className="w-28 h-28 rounded-full object-cover mx-auto border-4 border-white shadow-lg"
                      fallback={
                        <div
                          className="w-28 h-28 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 mx-auto flex items-center justify-center text-white text-4xl font-bold shadow-lg"
                          style={{ display: photoUrl ? 'none' : 'flex' }}
                        >
                          {(pointage.nom_complet || pointage.prenom || pointage.nom || 'A').charAt(0).toUpperCase()}
                        </div>
                      }
                    />
                    <span
                      className={`absolute bottom-0 right-1/2 translate-x-10 w-6 h-6 rounded-full border-3 border-white ${
                        isRetard ? 'bg-orange-500' : isPresent ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>

                  {/* Nom, direction, matricule */}
                  <div className="text-center mb-4">
                    <h3 className="font-bold text-gray-900 text-lg">
                      {pointage.nom_complet || `${pointage.prenom || ''} ${pointage.nom || ''}`.trim() || '-'}
                    </h3>
                    <p className="text-sm text-gray-500">{pointage.matricule}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {typeof pointage.direction === 'object'
                        ? (pointage.direction?.nom || pointage.direction?.code || '-')
                        : (pointage.direction || pointage.direction_nom || pointage.direction_code || '-')}
                    </p>
                    {isRetard ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 mt-2">
                        En retard
                      </span>
                    ) : isPresent ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 mt-2">
                        Present
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 mt-2">
                        Absent
                      </span>
                    )}
                  </div>

                  {/* Pointage times - dynamic details or simple view */}
                  {pointage.details && Array.isArray(pointage.details) && pointage.details.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 font-medium text-center mb-1">
                        {pointage.nombre_pointages || pointage.details.length} pointage(s)
                      </p>
                      {pointage.details
                        .sort((a, b) => (a.ordre || 0) - (b.ordre || 0))
                        .map((detail, idx) => {
                          const isEntree = detail.type_pointage === 'entree';
                          return (
                            <div
                              key={idx}
                              className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                                isEntree ? 'bg-green-50' : 'bg-red-50'
                              }`}
                            >
                              <span className={`text-xs font-medium ${isEntree ? 'text-green-600' : 'text-red-600'}`}>
                                {isEntree ? 'Entree' : 'Sortie'} {detail.ordre ? `#${detail.ordre}` : ''}
                              </span>
                              <span className={`font-bold text-sm ${isEntree ? 'text-green-700' : 'text-red-700'}`}>
                                {detail.heure || '--:--'}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-green-50 rounded-xl p-3 text-center">
                        <p className="text-xs text-green-600 font-medium mb-1">Arrivee</p>
                        <p className="font-bold text-green-700 text-lg">
                          {pointage.arrivee || pointage.heure_entree || '--:--'}
                        </p>
                      </div>
                      <div className="bg-red-50 rounded-xl p-3 text-center">
                        <p className="text-xs text-red-600 font-medium mb-1">Depart</p>
                        <p className="font-bold text-red-700 text-lg">
                          {pointage.depart || pointage.heure_sortie || '--:--'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Total hours */}
                  {totalH != null && (
                    <div className={`mt-3 rounded-xl p-3 text-center ${getHoursBg(totalH)}`}>
                      <p className="text-xs text-gray-500 font-medium mb-1">Total heures</p>
                      <p className={`font-bold text-2xl ${getHoursColor(totalH)}`}>
                        {formatDuration(totalH)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      </VigileErrorBoundary>
    </Layout>
  );
}
