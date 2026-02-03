/**
 * Page RH - Liste complète des agents
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';

export default function RHAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDirection, setSelectedDirection] = useState('');
  const [selectedSite, setSelectedSite] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await rhApi.getAllAgents().catch(err => {
        console.error('❌ RHAgents - Erreur API:', err);
        return null;
      });

      let extracted = [];
      if (res?.data && Array.isArray(res.data)) {
        extracted = res.data;
      } else if (Array.isArray(res)) {
        extracted = res;
      }

      setAgents(extracted);
    } catch (err) {
      console.error('❌ RHAgents - Erreur:', err);
      setError('Erreur lors du chargement des agents');
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  // Listes uniques de directions et sites
  const directions = useMemo(() => {
    const set = new Set(agents.map(a => a.direction_nom || a.direction_code).filter(Boolean));
    return [...set].sort();
  }, [agents]);

  const sites = useMemo(() => {
    const set = new Set(agents.map(a => a.site || a.site_code).filter(Boolean));
    return [...set].sort();
  }, [agents]);

  // Filtrer par direction et site
  const filteredAgents = useMemo(() => {
    let result = agents;
    if (selectedDirection) {
      result = result.filter(a => (a.direction_nom || a.direction_code) === selectedDirection);
    }
    if (selectedSite) {
      result = result.filter(a => (a.site || a.site_code) === selectedSite);
    }
    return result;
  }, [agents, selectedDirection, selectedSite]);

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
      key: 'direction_code',
      header: 'Direction',
      sortable: true,
      render: (row) => (
        <span className="text-gray-600">{row.direction_nom || row.direction_code || '-'}</span>
      )
    },
    {
      key: 'site',
      header: 'Site',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.site || row.site_code || '-'}</span>
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/rh/agent/${row.matricule}`); }}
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
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Liste des agents
            </h1>
            <p className="text-gray-500 mt-1">
              {loading ? 'Chargement...' : `${agents.length} agent(s)`}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={loadAgents}
                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors"
              >
                Réessayer
              </button>
            </div>
          </div>
        )}

        <DataTable
          data={filteredAgents}
          columns={columns}
          searchableFields={['nom_complet', 'matricule', 'direction_code', 'direction_nom', 'site', 'site_code']}
          loading={loading}
          emptyMessage="Aucun agent trouvé"
          pageSize={5}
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
