/**
 * Page Secrétaire - Liste des agents de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { secretaireApi } from '../../services/api';

export default function SecretaireAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const res = await secretaireApi.getAgents();
      setAgents(res.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'nom',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div className="font-medium">{row.nom} {row.prenom}</div>
      )
    },
    {
      key: 'matricule',
      header: 'Matricule',
      sortable: true,
      render: (row) => <span className="font-mono text-sm text-gray-500">{row.matricule}</span>
    },
    {
      key: 'absences',
      header: 'Absences',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.absences > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
        }`}>
          {row.absences || 0}
        </span>
      )
    },
    {
      key: 'retards',
      header: 'Retards',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.retards > 0 ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
        }`}>
          {row.retards || 0}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/secretaire/agent/${row.matricule}`); }}
          className="text-sm px-3 py-1 rounded-lg hover:bg-gray-100"
          style={{ color: '#49655a' }}
        >
          Voir détail
        </button>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Agents</h1>
            <p className="text-gray-500 mt-1">{agents.length} agent(s)</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        <DataTable
          data={agents}
          columns={columns}
          searchableFields={['nom', 'prenom', 'matricule']}
          loading={loading}
          emptyMessage="Aucun agent trouvé"
          pageSize={15}
          showColumnFilters={false}
          onRowClick={(row) => navigate(`/secretaire/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
