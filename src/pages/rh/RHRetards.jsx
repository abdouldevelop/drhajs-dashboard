/**
 * Page RH - Liste des retards
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';
import { extractArray } from '../../utils/dataExtractor';

export default function RHRetards() {
  const [retards, setRetards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDirection, setSelectedDirection] = useState('');
  const [selectedSite, setSelectedSite] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadRetards();
  }, [selectedDate]);

  const loadRetards = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getRetards(selectedDate).catch(() => null);
      const extractedRetards = extractArray(res, 'retards');
      setRetards(extractedRetards);
    } catch (err) {
      console.error('RHRetards - Erreur:', err);
      setRetards([]);
    } finally {
      setLoading(false);
    }
  };

  // Listes uniques de directions et sites
  const directions = useMemo(() => {
    const set = new Set(retards.map(r => r.direction_nom || r.direction_code).filter(Boolean));
    return [...set].sort();
  }, [retards]);

  const sites = useMemo(() => {
    const set = new Set(retards.map(r => r.site).filter(Boolean));
    return [...set].sort();
  }, [retards]);

  // Filtrer par direction et site
  const filteredRetards = useMemo(() => {
    let result = retards;
    if (selectedDirection) {
      result = result.filter(r => (r.direction_nom || r.direction_code) === selectedDirection);
    }
    if (selectedSite) {
      result = result.filter(r => r.site === selectedSite);
    }
    return result;
  }, [retards, selectedDirection, selectedSite]);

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
      key: 'direction_nom',
      header: 'Direction',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.direction_nom || row.direction_code || '-'}</span>
    },
    {
      key: 'site',
      header: 'Site',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.site || '-'}</span>
    },
    {
      key: 'arrivee',
      header: 'Arrivee',
      align: 'center',
      sortable: true,
      render: (row) => <span className="text-orange-600 font-medium">{row.arrivee}</span>
    },
    {
      key: 'duree_retard',
      header: 'Duree retard',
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
          onClick={(e) => { e.stopPropagation(); navigate(`/rh/agent/${row.matricule}`); }}
          className="text-sm px-3 py-1 rounded-lg hover:bg-gray-100"
          style={{ color: '#49655a' }}
        >
          Voir detail
        </button>
      )
    }
  ];

  // Filtres Direction et Site
  const extraFilters = (
    <>
      <select
        value={selectedDirection}
        onChange={(e) => { setSelectedDirection(e.target.value); setSelectedSite(''); }}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
      >
        <option value="">Toutes les directions</option>
        {directions.map(d => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <select
        value={selectedSite}
        onChange={(e) => setSelectedSite(e.target.value)}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
      >
        <option value="">Tous les sites</option>
        {sites.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Agents en retard
            </h1>
            <p className="text-gray-500 mt-1">{filteredRetards.length} retard(s) ce jour</p>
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
          data={filteredRetards}
          columns={columns}
          searchableFields={['nom_complet', 'matricule', 'direction_nom', 'direction_code', 'site']}
          loading={loading}
          emptyMessage="Aucun retard"
          pageSize={15}
          showColumnFilters={false}
          extraFilters={extraFilters}
          onRowClick={(row) => navigate(`/rh/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
