/**
 * Dashboard Vigile
 * Vue des pointages du site assigné au vigile
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { vigileApi } from '../../services/api';
import { API_BASE_URL } from '../../utils/constants';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadDashboard();
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  // Fonction utilitaire pour extraire les données de la réponse API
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

      const [siteRes, pointagesRes] = await Promise.all([
        vigileApi.getMonSite().catch(() => null),
        vigileApi.getPointages(selectedDate).catch(() => null)
      ]);

      console.log('Vigile - Site response:', siteRes);
      console.log('Vigile - Pointages response:', pointagesRes);

      const extractedPointages = extractData(pointagesRes, true);
      console.log('Vigile - Extracted pointages:', extractedPointages);
      if (extractedPointages.length > 0) {
        console.log('Vigile - First pointage structure:', extractedPointages[0]);
      }

      setSite(extractData(siteRes, false));
      setPointages(extractedPointages);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les pointages par recherche
  const filteredPointages = pointages.filter(p => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const nomComplet = p.nom_complet || `${p.prenom || ''} ${p.nom || ''}`.trim();
    return (
      nomComplet.toLowerCase().includes(query) ||
      (p.matricule || '').toLowerCase().includes(query)
    );
  });

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Pointages du site
            </h1>
            {site && (
              <p className="text-gray-500 mt-1">
                {site.nom || site.site_nom || 'Site'} ({site.code || site.site_code || ''})
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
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
              🔄
            </button>
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
            <button
              onClick={loadDashboard}
              className="ml-4 underline hover:no-underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Barre de recherche */}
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

        {/* Pointages avec photos */}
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
            {searchQuery ? 'Aucun résultat pour cette recherche' : 'Aucun pointage enregistré'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPointages.map((pointage, index) => {
              const isRetard = pointage.retard === 'Oui' || pointage.en_retard === true || pointage.is_retard === true;
              const isPresent = pointage.arrivee || pointage.pointage_1 || pointage.heure_entree;
              const rawPhoto = pointage.photo || pointage.photo_url || pointage.avatar;
              const photoUrl = rawPhoto ? (rawPhoto.startsWith('http') ? rawPhoto : `${API_BASE_URL}${rawPhoto}`) : null;

              return (
                <div
                  key={pointage.matricule || index}
                  className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all hover:shadow-lg ${
                    isRetard ? 'border-orange-400' : isPresent ? 'border-green-400' : 'border-gray-200'
                  }`}
                >
                  {/* Photo grande et centrée */}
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
                    {/* Badge statut en bas à droite de la photo */}
                    <span
                      className={`absolute bottom-0 right-1/2 translate-x-10 w-6 h-6 rounded-full border-3 border-white ${
                        isRetard ? 'bg-orange-500' : isPresent ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>

                  {/* Nom, direction et matricule */}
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
                        Présent
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 mt-2">
                        Absent
                      </span>
                    )}
                  </div>

                  {/* Heures de pointage */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-green-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-green-600 font-medium mb-1">Arrivée</p>
                      <p className="font-bold text-green-700 text-lg">
                        {pointage.arrivee || pointage.pointage_1 || pointage.heure_entree || '--:--'}
                      </p>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-yellow-600 font-medium mb-1">Pause</p>
                      <p className="font-bold text-yellow-700 text-lg">
                        {pointage.pause || pointage.pointage_2 || pointage.heure_pause || '--:--'}
                      </p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-blue-600 font-medium mb-1">Retour</p>
                      <p className="font-bold text-blue-700 text-lg">
                        {pointage.retour || pointage.pointage_3 || pointage.heure_retour || '--:--'}
                      </p>
                    </div>
                    <div className="bg-red-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-red-600 font-medium mb-1">Départ</p>
                      <p className="font-bold text-red-700 text-lg">
                        {pointage.depart || pointage.pointage_4 || pointage.heure_sortie || '--:--'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
