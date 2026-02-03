/**
 * Page Directeur - Retards de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { directeurApi } from '../../services/api';

export default function DirecteurRetards() {
  const [retards, setRetards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    loadRetards();
  }, [selectedDate]);

  const loadRetards = async () => {
    try {
      setLoading(true);
      const res = await directeurApi.getRetards(selectedDate);
      setRetards(res.data || []);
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
      key: 'arrivee',
      header: 'Arrivée',
      align: 'center',
      sortable: true,
      render: (row) => <span className="text-orange-600 font-medium">{row.arrivee}</span>
    },
    {
      key: 'duree_retard',
      header: 'Durée',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
          {row.duree_retard}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/directeur/agent/${row.matricule}`); }}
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
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Retards</h1>
            <p className="text-gray-500 mt-1">{retards.length} retard(s)</p>
          </div>
          <input
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={retards}
          columns={columns}
          searchableFields={['nom_complet', 'matricule']}
          loading={loading}
          emptyMessage="Aucun retard"
          pageSize={15}
          onRowClick={(row) => navigate(`/directeur/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
