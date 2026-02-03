/**
 * Page Directeur - Missions de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { directeurApi } from '../../services/api';

export default function DirecteurMissions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    loadMissions();
  }, [selectedDate]);

  const loadMissions = async () => {
    try {
      setLoading(true);
      const res = await directeurApi.getMissions(selectedDate);
      setMissions(res.data || []);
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
      key: 'objet',
      header: 'Objet',
      sortable: true,
      render: (row) => <span className="text-sm">{row.objet}</span>
    },
    {
      key: 'lieu',
      header: 'Lieu',
      sortable: true,
      render: (row) => <span className="text-sm text-gray-500">{row.lieu}</span>
    },
    {
      key: 'date_debut',
      header: 'Période',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-sm">{row.date_debut} - {row.date_fin}</span>
      )
    },
    {
      key: 'ordre_mission',
      header: 'Ordre',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {row.ordre_mission}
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
          Voir agent
        </button>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Missions</h1>
            <p className="text-gray-500 mt-1">{missions.length} agent(s) en mission</p>
          </div>
          <input
            type="date"
            value={selectedDate}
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
          data={missions}
          columns={columns}
          searchableFields={['nom_complet', 'matricule', 'objet', 'lieu']}
          loading={loading}
          emptyMessage="Aucune mission en cours"
          pageSize={15}
          onRowClick={(row) => navigate(`/directeur/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
