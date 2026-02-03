/**
 * Page Directeur - Détail d'un agent
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { directeurApi } from '../../services/api';

export default function DirecteurAgentDetail() {
  const { matricule } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAgent();
  }, [matricule]);

  const loadAgent = async () => {
    try {
      setLoading(true);
      const res = await directeurApi.getAgent(matricule);
      setAgent(res.data);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
            ← Retour
          </button>
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Détail de l'agent
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center">Chargement...</div>
        ) : agent ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Informations
              </h2>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-500">Nom complet</dt>
                  <dd className="font-medium">{agent.agent?.nom_complet || agent.nom_complet}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Matricule</dt>
                  <dd className="font-mono">{agent.agent?.matricule || matricule}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
                Historique
              </h2>
              {agent.pointages?.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-3 py-2 text-sm">Date</th>
                      <th className="text-center px-3 py-2 text-sm">Arrivée</th>
                      <th className="text-center px-3 py-2 text-sm">Départ</th>
                      <th className="text-center px-3 py-2 text-sm">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {agent.pointages.map((p, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-3 py-2">{p.date}</td>
                        <td className="px-3 py-2 text-center text-green-600">{p.arrivee || '-'}</td>
                        <td className="px-3 py-2 text-center text-red-600">{p.depart || '-'}</td>
                        <td className="px-3 py-2 text-center font-medium">{p.total_heures || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-500 text-center py-4">Aucun pointage</p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
