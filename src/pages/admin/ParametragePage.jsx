import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { parametrageApi, adminApi } from '../../services/api';

export default function ParametragePage() {
  const [activeTab, setActiveTab] = useState('horaires');
  const [parametres, setParametres] = useState([]);
  const [categoriesRetard, setCategoriesRetard] = useState([]);
  const [motifs, setMotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [paramsRes, catsRes, motifsRes] = await Promise.all([
        parametrageApi.getParametres().catch(() => null),
        parametrageApi.getCategoriesRetard().catch(() => null),
        adminApi.getMotifs().catch(() => null)
      ]);
      setParametres(extractData(paramsRes));
      setCategoriesRetard(extractData(catsRes));
      setMotifs(extractData(motifsRes));
    } catch (err) {
      setError('Erreur lors du chargement des paramètres');
      console.error(err);
      setParametres([]);
      setCategoriesRetard([]);
      setMotifs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateParametre = async (cle, valeur) => {
    try {
      await parametrageApi.updateParametre(cle, { valeur });
      loadData();
    } catch (err) {
      alert(err.message || 'Erreur lors de la mise à jour');
    }
  };

  const tabs = [
    { id: 'horaires', label: 'Horaires de référence' },
    { id: 'alertes', label: 'Alertes' },
    { id: 'retards', label: 'Catégories de retard' },
    { id: 'motifs', label: 'Types de justification' }
  ];

  // Paramètres par défaut si l'API ne retourne pas de données
  const defaultParams = {
    heure_arrivee: '08:00',
    heure_pause_debut: '12:00',
    heure_pause_fin: '13:00',
    heure_depart: '16:30',
    duree_pause: '60',
    seuil_alerte_sync: '18',
    seuil_heures_sup: '16:30'
  };

  const getParamValue = (cle) => {
    const param = parametres.find(p => p.cle === cle);
    return param?.valeur || defaultParams[cle] || '';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
          Paramétrage
        </h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        {/* Onglets */}
        <div className="border-b border-gray-200">
          <nav className="flex gap-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Contenu des onglets */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {activeTab === 'horaires' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                Horaires de référence
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Heure d'arrivée
                  </label>
                  <input
                    type="time"
                    value={getParamValue('heure_arrivee')}
                    onChange={(e) => handleUpdateParametre('heure_arrivee', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Heure de référence pour détecter les retards</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Heure de départ
                  </label>
                  <input
                    type="time"
                    value={getParamValue('heure_depart')}
                    onChange={(e) => handleUpdateParametre('heure_depart', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Heure de référence pour le départ</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Début pause
                  </label>
                  <input
                    type="time"
                    value={getParamValue('heure_pause_debut')}
                    onChange={(e) => handleUpdateParametre('heure_pause_debut', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Heure minimum de départ en pause</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fin pause
                  </label>
                  <input
                    type="time"
                    value={getParamValue('heure_pause_fin')}
                    onChange={(e) => handleUpdateParametre('heure_pause_fin', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Heure maximum de retour de pause</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durée pause (minutes)
                  </label>
                  <input
                    type="number"
                    value={getParamValue('duree_pause')}
                    onChange={(e) => handleUpdateParametre('duree_pause', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Durée déduite automatiquement</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Seuil heures supplémentaires
                  </label>
                  <input
                    type="time"
                    value={getParamValue('seuil_heures_sup')}
                    onChange={(e) => handleUpdateParametre('seuil_heures_sup', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Heure à partir de laquelle comptabiliser</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'alertes' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                Paramètres d'alertes
              </h2>
              <div className="max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Seuil alerte synchronisation tablette (heures)
                </label>
                <input
                  type="number"
                  value={getParamValue('seuil_alerte_sync')}
                  onChange={(e) => handleUpdateParametre('seuil_alerte_sync', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Délai en heures avant de générer une alerte pour les tablettes non synchronisées
                </p>
              </div>
            </div>
          )}

          {activeTab === 'retards' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                Catégories de retard
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: '#49655a' }}>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Catégorie</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Seuil min (min)</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Seuil max (min)</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Couleur</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white border-b border-gray-50 hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium">Léger</td>
                      <td className="px-4 py-3 text-center">1</td>
                      <td className="px-4 py-3 text-center">30</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block w-4 h-4 rounded bg-yellow-400"></span>
                      </td>
                    </tr>
                    <tr className="bg-gray-50/50 border-b border-gray-50 hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium">Modéré</td>
                      <td className="px-4 py-3 text-center">31</td>
                      <td className="px-4 py-3 text-center">60</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block w-4 h-4 rounded bg-orange-400"></span>
                      </td>
                    </tr>
                    <tr className="bg-white border-b border-gray-50 hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium">Important</td>
                      <td className="px-4 py-3 text-center">61</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block w-4 h-4 rounded bg-red-500"></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'motifs' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                  Types de justification
                </h2>
              </div>
              <div className="space-y-2">
                {motifs.length > 0 ? (
                  motifs.map((motif) => (
                    <div
                      key={motif.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="font-medium">{motif.libelle || motif.nom}</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        motif.actif !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {motif.actif !== false ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    Aucun type de justification configuré
                  </p>
                )}
              </div>
              <p className="text-sm text-gray-500">
                Pour gérer les motifs de justification, utilisez la page "Motifs" dans le menu.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
