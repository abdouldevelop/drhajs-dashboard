/**
 * Page Directeur - Liste des pointages de sa direction
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import PointageDetails from '../../components/common/PointageDetails';
import { directeurApi } from '../../services/api';
import { formatDuration } from '../../utils/formatDuration';

export default function DirecteurPointages() {
  const [pointages, setPointages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    loadPointages();
  }, [selectedDate]);

  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    if (response.agents && Array.isArray(response.agents)) return response.agents;
    return [];
  };

  const loadPointages = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await directeurApi.getAgents(selectedDate);
      setPointages(extractData(res));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des pointages');
      setPointages([]);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-medium">{row.nom_complet || row.nom}</span>
          <span className="text-xs text-gray-400 ml-2">({row.matricule})</span>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/directeur/agent/${row.matricule}`); }}
            className="ml-2 text-xs px-2 py-0.5 rounded text-white hover:opacity-80 transition-opacity"
            style={{ backgroundColor: '#49655a' }}
            title="Voir fiche agent"
          >
            Fiche
          </button>
        </div>
      )
    },
    {
      key: 'arrivee',
      header: 'Arrivee',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-green-600 font-medium">
          {row.arrivee || row.premiere_entree || row.heure_entree || '-'}
        </span>
      )
    },
    {
      key: 'depart',
      header: 'Depart',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-red-600 font-medium">
          {row.depart || row.derniere_sortie || row.heure_sortie || '-'}
        </span>
      )
    },
    {
      key: 'nombre_pointages',
      header: 'Pointages',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-blue-600 font-medium">
          {row.nombre_pointages != null ? row.nombre_pointages : '-'}
        </span>
      )
    },
    {
      key: 'total_heures',
      header: 'Total',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-purple-600 font-semibold">
          {formatDuration(row.total_heures)}
        </span>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Pointages
            </h1>
            <p className="text-gray-500 mt-1">
              {pointages.length} agent(s)
              <span className="text-xs text-gray-400 ml-2">- Cliquez sur une ligne pour voir les details</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <button
              onClick={loadPointages}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Actualiser"
            >
              🔄
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
            <button
              onClick={loadPointages}
              className="ml-4 underline hover:no-underline"
            >
              Reessayer
            </button>
          </div>
        )}

        <DataTable
          data={pointages}
          columns={columns}
          searchableFields={['nom_complet', 'nom', 'matricule']}
          loading={loading}
          emptyMessage="Aucun pointage enregistre"
          pageSize={20}
          showColumnFilters={false}
          rowKey="matricule"
          expandableRowRender={(row) => (
            <PointageDetails
              matricule={row.matricule}
              date={selectedDate}
              fetchDetails={directeurApi.getPointageDetails}
            />
          )}
        />
      </div>
    </Layout>
  );
}
