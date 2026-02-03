/**
 * Page RH - Agents en cours (présents actuellement)
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { rhApi } from '../../services/api';

export default function RHEnCours() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAgents();
    const interval = setInterval(loadAgents, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadAgents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getEnCours().catch(() => null);
      setAgents(extractData(res));
    } catch (err) {
      console.error(err);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Agents en cours
            </h1>
            <p className="text-gray-500 mt-1">
              {agents.length} agent(s) actuellement présent(s)
            </p>
          </div>
          <button
            onClick={loadAgents}
            className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            🔄 Actualiser
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center">Chargement...</div>
        ) : agents.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500">
            Aucun agent présent actuellement
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{agent.nom_complet}</h3>
                    <p className="text-sm text-gray-500">{agent.matricule}</p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    En cours
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Arrivée:</span>
                    <span className="ml-1 font-medium text-green-600">{agent.arrivee}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Site:</span>
                    <span className="ml-1">{agent.site_code}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
