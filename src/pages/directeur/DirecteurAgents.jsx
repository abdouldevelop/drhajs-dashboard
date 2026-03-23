/**
 * Page Directeur - Liste des agents de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { directeurApi } from '../../services/api';

export default function DirecteurAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    loadAgents();
  }, [selectedDate]);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const res = await directeurApi.getAgents(selectedDate);
      setAgents(res.data || []);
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
      ABSENT: 'bg-red-100 text-red-800',
      retard: 'bg-orange-100 text-orange-800',
      mission: 'bg-blue-100 text-blue-800',
      TERMINE: 'bg-green-100 text-green-800',
      PRESENT: 'bg-blue-100 text-blue-800',
      INCOMPLET: 'bg-yellow-100 text-yellow-800'
    };
    const labels = {
      present: 'Présent',
      absent: 'Absent',
      ABSENT: 'Absent',
      retard: 'Retard',
      mission: 'Mission',
      TERMINE: 'Terminé',
      PRESENT: 'Présent',
      INCOMPLET: 'Incomplet'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status] || status}
      </span>
    );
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
      render: (row) => (
        <span className={row.arrivee ? 'text-green-600' : 'text-gray-400'}>
          {row.arrivee || '-'}
        </span>
      )
    },
    {
      key: 'depart',
      header: 'Départ',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className={row.depart ? 'text-red-600' : 'text-gray-400'}>
          {row.depart || '-'}
        </span>
      )
    },
    {
      key: 'nombre_pointages',
      header: 'Pointages',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-sm font-medium text-gray-600">
          {row.nombre_pointages != null ? row.nombre_pointages : '-'}
        </span>
      )
    },
    {
      key: 'statut',
      header: 'Statut',
      align: 'center',
      sortable: true,
      render: (row) => getStatusBadge(row.statut)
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
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Agents de ma direction
          </h1>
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
          data={agents}
          columns={columns}
          searchableFields={['nom_complet', 'matricule']}
          loading={loading}
          emptyMessage="Aucun agent trouvé"
          pageSize={15}
          showColumnFilters={false}
          onRowClick={(row) => navigate(`/directeur/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
