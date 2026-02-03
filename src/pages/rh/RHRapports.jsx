/**
 * Page RH - Génération de rapports
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { rhApi } from '../../services/api';

export default function RHRapports() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [dateDebut, setDateDebut] = useState(new Date(new Date().setDate(1)).toISOString().split('T')[0]);
  const [dateFin, setDateFin] = useState(new Date().toISOString().split('T')[0]);
  const [typeRapport, setTypeRapport] = useState('presence');

  const typesRapports = [
    { value: 'presence', label: 'Rapport de présence', icon: '✅', description: 'Résumé des présences par jour et par direction' },
    { value: 'absences', label: 'Rapport d\'absences', icon: '❌', description: 'Liste des absences avec justifications' },
    { value: 'retards', label: 'Rapport de retards', icon: '⏰', description: 'Analyse des retards par agent et par direction' },
    { value: 'heures', label: 'Rapport d\'heures', icon: '📊', description: 'Cumul des heures travaillées par agent' },
    { value: 'missions', label: 'Rapport de missions', icon: '✈️🚗', description: 'Liste des missions par période' },
    { value: 'synthese', label: 'Rapport de synthèse', icon: '📑', description: 'Vue d\'ensemble complète de la période' }
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Simuler une génération de rapport
      // Dans une vraie implémentation, appeler une API backend
      await new Promise(resolve => setTimeout(resolve, 2000));

      setSuccess(`Rapport "${typesRapports.find(t => t.value === typeRapport)?.label}" généré avec succès pour la période du ${dateDebut} au ${dateFin}`);
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la génération du rapport');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Génération de rapports
          </h1>
          <p className="text-gray-500 mt-1">
            Créez des rapports détaillés pour vos analyses
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        {/* Formulaire de génération */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
            Paramètres du rapport
          </h2>

          <div className="space-y-6">
            {/* Type de rapport */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de rapport
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {typesRapports.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setTypeRapport(type.value)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      typeRapport === type.value
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{type.icon}</span>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{type.label}</div>
                        <div className="text-xs text-gray-500 mt-1">{type.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Période */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de début
                </label>
                <input
                  type="date"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de fin
                </label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>

            {/* Bouton de génération */}
            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="px-6 py-2.5 rounded-lg text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: loading ? '#9E9E9E' : '#f39323' }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span>
                    Génération en cours...
                  </span>
                ) : (
                  'Générer le rapport'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Rapports récents */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
              Rapports récents
            </h2>
          </div>
          <div className="p-8 text-center text-gray-500">
            <p>Aucun rapport généré récemment</p>
            <p className="text-sm mt-2">Les rapports générés apparaîtront ici</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
