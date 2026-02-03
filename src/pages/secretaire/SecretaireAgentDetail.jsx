/**
 * Page Secrétaire - Détail d'un agent de sa direction
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { secretaireApi } from '../../services/api';

export default function SecretaireAgentDetail() {
  const { matricule } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    loadAgentDetail();
  }, [matricule, selectedMonth]);

  const loadAgentDetail = async () => {
    try {
      setLoading(true);
      const res = await secretaireApi.getAgentDetail(matricule, selectedMonth);
      setAgent(res.data?.agent || null);
      setPointages(res.data?.pointages || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      present: 'bg-green-100 text-green-800',
      absent: 'bg-red-100 text-red-800',
      retard: 'bg-orange-100 text-orange-800',
      mission: 'bg-blue-100 text-blue-800',
      justifie: 'bg-purple-100 text-purple-800'
    };
    const labels = {
      present: 'Présent',
      absent: 'Absent',
      retard: 'Retard',
      mission: 'Mission',
      justifie: 'Justifié'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 text-center">Chargement...</div>
      </Layout>
    );
  }

  if (!agent) {
    return (
      <Layout>
        <div className="p-8 text-center text-red-600">Agent non trouvé</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/secretaire/agents')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            ← Retour
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              {agent.nom} {agent.prenom}
            </h1>
            <p className="text-gray-500">{agent.matricule}</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        {/* Stats du mois */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Jours travaillés</p>
            <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{agent.jours_travailles || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Absences</p>
            <p className="text-2xl font-bold text-red-600">{agent.absences || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Retards</p>
            <p className="text-2xl font-bold text-orange-600">{agent.retards || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Missions</p>
            <p className="text-2xl font-bold text-blue-600">{agent.missions || 0}</p>
          </div>
        </div>

        {/* Filtre mois */}
        <div className="flex justify-end">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        {/* Historique pointages */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold" style={{ color: '#49655a' }}>Historique du mois</h2>
          </div>
          {pointages.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Aucun pointage pour ce mois</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Arrivée</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Départ</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pointages.map((p, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{p.date}</td>
                    <td className="px-4 py-3 text-center">{p.heure_arrivee || '-'}</td>
                    <td className="px-4 py-3 text-center">{p.heure_depart || '-'}</td>
                    <td className="px-4 py-3 text-center">{getStatusBadge(p.statut)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
