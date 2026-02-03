/**
 * Page RH - Liste des pointages
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';

export default function RHPointages() {
  const [pointages, setPointages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDirection, setSelectedDirection] = useState('');
  const [selectedSite, setSelectedSite] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadPointages();
  }, [selectedDate]);

  // Fonction utilitaire pour extraire les données de la réponse API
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
      const res = await rhApi.getAgents({ date: selectedDate }).catch(() => null);
      setPointages(extractData(res));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des pointages');
      setPointages([]);
    } finally {
      setLoading(false);
    }
  };

  // Listes uniques de directions (site_code = code direction) et sites
  const directions = useMemo(() => {
    const set = new Set(pointages.map(p => p.direction_nom || p.direction || p.site_code).filter(Boolean));
    return [...set].sort();
  }, [pointages]);

  const sites = useMemo(() => {
    const set = new Set(pointages.map(p => p.site).filter(Boolean));
    return [...set].sort();
  }, [pointages]);

  // Filtrer par direction et site
  const filteredPointages = useMemo(() => {
    let result = pointages;
    if (selectedDirection) {
      result = result.filter(p => (p.direction_nom || p.direction || p.site_code) === selectedDirection);
    }
    if (selectedSite) {
      result = result.filter(p => p.site === selectedSite);
    }
    return result;
  }, [pointages, selectedDirection, selectedSite]);

  const columns = [
    {
      key: 'nom_complet',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-medium">{row.nom_complet || row.nom}</span>
          <span className="text-xs text-gray-400 ml-2">({row.matricule})</span>
        </div>
      )
    },
    {
      key: 'site_code',
      header: 'Direction',
      sortable: true,
      render: (row) => <span className="text-gray-600 text-sm">{row.direction_nom || row.direction || row.site_code || '-'}</span>
    },
    {
      key: 'site',
      header: 'Site',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.site || '-'}</span>
    },
    {
      key: 'arrivee',
      header: 'Arrivée',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-green-600 font-medium">
          {row.arrivee || row.pointage_1 || row.heure_entree || '-'}
        </span>
      )
    },
    {
      key: 'pause',
      header: 'Pause',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-yellow-600 font-medium">
          {row.pause || row.pointage_2 || row.heure_pause || '-'}
        </span>
      )
    },
    {
      key: 'retour',
      header: 'Retour',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-blue-600 font-medium">
          {row.retour || row.pointage_3 || row.heure_retour || '-'}
        </span>
      )
    },
    {
      key: 'depart',
      header: 'Départ',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-red-600 font-medium">
          {row.depart || row.pointage_4 || row.heure_sortie || '-'}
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
          {row.total_heures != null ? `${Number(row.total_heures).toFixed(2)}h` : '-'}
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
            <p className="text-gray-500 mt-1">{pointages.length} pointage(s) enregistré(s)</p>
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
              Réessayer
            </button>
          </div>
        )}

        <DataTable
          data={filteredPointages}
          columns={columns}
          searchableFields={['nom_complet', 'nom', 'matricule', 'site_code', 'site']}
          loading={loading}
          emptyMessage="Aucun pointage enregistré"
          pageSize={20}
          showColumnFilters={false}
          extraFilters={
            <>
              <select
                value={selectedDirection}
                onChange={(e) => { setSelectedDirection(e.target.value); setSelectedSite(''); }}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
              >
                <option value="">Toutes les directions</option>
                {directions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
              >
                <option value="">Tous les sites</option>
                {sites.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </>
          }
          onRowClick={(row) => navigate(`/rh/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
