/**
 * Page Secrétaire - Absents de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { secretaireApi } from '../../services/api';

export default function SecretaireAbsents() {
  const [absents, setAbsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    loadAbsents();
  }, [selectedDate]);

  const loadAbsents = async () => {
    try {
      setLoading(true);
      const res = await secretaireApi.getAbsents(selectedDate);
      setAbsents(res.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => <span className="font-medium">{row.nom_complet}</span>
    },
    {
      key: 'matricule',
      header: 'Matricule',
      sortable: true,
      render: (row) => <span className="font-mono text-sm text-gray-500">{row.matricule}</span>
    },
    {
      key: 'justifie',
      header: 'Statut',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.justifie
            ? 'bg-purple-100 text-purple-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {row.justifie ? 'Justifié' : 'Non justifié'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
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
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Absents</h1>
            <p className="text-gray-500 mt-1">{absents.length} absent(s)</p>
          </div>
          <input
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        <DataTable
          data={absents}
          columns={columns}
          searchableFields={['nom_complet', 'matricule']}
          loading={loading}
          emptyMessage="Aucun absent"
          pageSize={15}
          showColumnFilters={false}
          onRowClick={(row) => navigate(`/secretaire/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
