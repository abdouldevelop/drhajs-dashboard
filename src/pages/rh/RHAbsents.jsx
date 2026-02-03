/**
 * Page RH - Liste des absents
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';
import { extractArray } from '../../utils/dataExtractor';

export default function RHAbsents() {
  const [absents, setAbsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDirection, setSelectedDirection] = useState('');
  const [selectedSite, setSelectedSite] = useState('');

  useEffect(() => {
    loadAbsents();
  }, [selectedDate]);

  const loadAbsents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getAbsents(selectedDate).catch(() => null);
      const extractedAbsents = extractArray(res, 'absents');
      setAbsents(extractedAbsents);
    } catch (err) {
      console.error('Erreur RHAbsents:', err);
      setAbsents([]);
    } finally {
      setLoading(false);
    }
  };

  // Extraire les listes uniques de directions et sites
  const directions = useMemo(() => {
    const set = new Set(absents.map(a => a.direction_nom || a.direction_code).filter(Boolean));
    return [...set].sort();
  }, [absents]);

  const sites = useMemo(() => {
    const set = new Set(absents.map(a => a.site).filter(Boolean));
    return [...set].sort();
  }, [absents]);

  // Filtrer les données par direction et site sélectionnés
  const filteredAbsents = useMemo(() => {
    let result = absents;
    if (selectedDirection) {
      result = result.filter(a => (a.direction_nom || a.direction_code) === selectedDirection);
    }
    if (selectedSite) {
      result = result.filter(a => a.site === selectedSite);
    }
    return result;
  }, [absents, selectedDirection, selectedSite]);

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
    }
  ];

  // Filtres Direction et Site rendus dans la barre du DataTable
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
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Agents absents
          </h1>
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
          data={filteredAbsents}
          columns={columns}
          searchableFields={['nom_complet', 'matricule', 'direction_nom', 'direction_code', 'site']}
          loading={loading}
          emptyMessage="Aucun absent"
          pageSize={15}
          showColumnFilters={false}
          extraFilters={extraFilters}
        />
      </div>
    </Layout>
  );
}
