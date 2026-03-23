import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { parametrageApi, adminApi } from '../../services/api';

export default function JoursFeriesPage() {
  const [activeTab, setActiveTab] = useState('feries');
  const [joursFeries, setJoursFeries] = useState([]);
  const [joursExceptionnels, setJoursExceptionnels] = useState([]);
  const [directions, setDirections] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ date: '', libelle: '', motif: '', direction_id: '' });

  useEffect(() => {
    loadData();
  }, [selectedYear]);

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
      const [feriesRes, exceptRes, directionsRes] = await Promise.all([
        parametrageApi.getJoursFeries(selectedYear).catch(() => null),
        parametrageApi.getJoursExceptionnels().catch(() => null),
        adminApi.getDirections().catch(() => null)
      ]);
      setJoursFeries(extractData(feriesRes));
      setJoursExceptionnels(extractData(exceptRes));
      setDirections(extractData(directionsRes));
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
      setJoursFeries([]);
      setJoursExceptionnels([]);
      setDirections([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === 'feries') {
        await parametrageApi.createJourFerie({
          date: formData.date,
          libelle: formData.libelle
        });
      } else {
        await parametrageApi.createJourExceptionnel({
          date: formData.date,
          motif: formData.motif,
          direction_id: formData.direction_id || null
        });
      }
      setShowModal(false);
      setFormData({ date: '', libelle: '', motif: '', direction_id: '' });
      loadData();
    } catch (err) {
      alert(err.message || 'Erreur lors de la création');
    }
  };

  const handleDeleteFerie = async (jour) => {
    if (window.confirm(`Supprimer le jour férié "${jour.libelle}" ?`)) {
      try {
        await parametrageApi.deleteJourFerie(jour.id);
        loadData();
      } catch (err) {
        alert(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleDeleteExceptionnel = async (jour) => {
    if (window.confirm(`Supprimer le jour exceptionnel "${jour.motif}" ?`)) {
      try {
        await parametrageApi.deleteJourExceptionnel(jour.id);
        loadData();
      } catch (err) {
        alert(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleCopyYear = async () => {
    const targetYear = parseInt(prompt('Copier vers quelle année ?', selectedYear + 1));
    if (targetYear && targetYear !== selectedYear) {
      try {
        await parametrageApi.copierJoursFeries(selectedYear, targetYear);
        alert(`Jours fériés copiés vers ${targetYear}`);
      } catch (err) {
        alert(err.message || 'Erreur lors de la copie');
      }
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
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
          Jours fériés et exceptionnels
        </h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        {/* Onglets */}
        <div className="border-b border-gray-200">
          <nav className="flex gap-4">
            <button
              onClick={() => setActiveTab('feries')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'feries'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Jours fériés
            </button>
            <button
              onClick={() => setActiveTab('exceptionnels')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'exceptionnels'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Jours exceptionnels
            </button>
          </nav>
        </div>

        {/* Contenu */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {activeTab === 'feries' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700">Année :</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    {[2024, 2025, 2026, 2027, 2028].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleCopyYear}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Copier vers une autre année
                  </button>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="px-4 py-2 text-white rounded-lg"
                  style={{ backgroundColor: '#f39323' }}
                >
                  + Ajouter un jour férié
                </button>
              </div>

              <div className="space-y-2">
                {joursFeries.length > 0 ? (
                  joursFeries.map((jour) => (
                    <div
                      key={jour.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{jour.libelle}</div>
                        <div className="text-sm text-gray-500">{formatDate(jour.date)}</div>
                      </div>
                      <button
                        onClick={() => handleDeleteFerie(jour)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Aucun jour férié défini pour {selectedYear}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'exceptionnels' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => setShowModal(true)}
                  className="px-4 py-2 text-white rounded-lg"
                  style={{ backgroundColor: '#f39323' }}
                >
                  + Ajouter un jour exceptionnel
                </button>
              </div>

              <div className="space-y-2">
                {joursExceptionnels.length > 0 ? (
                  joursExceptionnels.map((jour) => (
                    <div
                      key={jour.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{jour.motif}</div>
                        <div className="text-sm text-gray-500">
                          {formatDate(jour.date)} -
                          {jour.direction_id ? ` Direction: ${jour.direction_nom || jour.direction_id}` : ' Toutes les directions'}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteExceptionnel(jour)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Aucun jour exceptionnel défini
                  </p>
                )}
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Note :</strong> Un jour exceptionnel est un jour de travail obligatoire
                  (ex: recensement urgent). Un agent qui ne pointe pas ce jour est marqué absent.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                {activeTab === 'feries' ? 'Nouveau jour férié' : 'Nouveau jour exceptionnel'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>

                {activeTab === 'feries' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Libellé
                    </label>
                    <input
                      type="text"
                      value={formData.libelle}
                      onChange={(e) => setFormData({ ...formData, libelle: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="Ex: Fête de l'Indépendance"
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Motif
                      </label>
                      <input
                        type="text"
                        value={formData.motif}
                        onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Ex: Recensement urgent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Concerne
                      </label>
                      <select
                        value={formData.direction_id}
                        onChange={(e) => setFormData({ ...formData, direction_id: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="">Toutes les directions</option>
                        {directions.map((dir) => (
                          <option key={dir.id} value={dir.id}>
                            {dir.nom || dir.name} ({dir.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg"
                    style={{ backgroundColor: '#f39323' }}
                  >
                    Créer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
