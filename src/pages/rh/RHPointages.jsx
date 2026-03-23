/**
 * Page RH - Liste des pointages
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import PointageDetails from '../../components/common/PointageDetails';
import { rhApi } from '../../services/api';
import { formatDuration } from '../../utils/formatDuration';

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

  // Fonction utilitaire pour extraire les donnees de la reponse API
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

  // Listes uniques de directions et sites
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

  // Export Excel
  const handleExportExcel = () => {
    const rows = filteredPointages.map(row => ({
      'Agent': row.nom_complet || row.nom || '',
      'Matricule': row.matricule || '',
      'Direction': row.direction_nom || row.direction || row.site_code || '',
      'Site': row.site || '',
      'Arrivee': row.arrivee || row.heure_entree || '',
      'Depart': row.depart || row.heure_sortie || '',
      'Pointage(s)': row.nombre_pointages != null ? row.nombre_pointages : '',
      'Total Heures': formatDuration(row.total_heures)
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 28 }, { wch: 12 }, { wch: 20 }, { wch: 20 },
      { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pointages');
    XLSX.writeFile(wb, `pointages_${selectedDate}.xlsx`);
  };

  // Export PDF
  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(16);
    doc.setTextColor(73, 101, 90);
    doc.text('Pointages', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    const parts = [`Date : ${selectedDate}`];
    if (selectedDirection) parts.push(`Direction : ${selectedDirection}`);
    if (selectedSite) parts.push(`Site : ${selectedSite}`);
    parts.push(`${filteredPointages.length} agent(s)`);
    doc.text(parts.join('  |  '), 14, 26);

    doc.autoTable({
      startY: 32,
      head: [['Agent', 'Matricule', 'Direction', 'Site', 'Arrivee', 'Depart', 'Pointage(s)', 'Total']],
      body: filteredPointages.map(row => [
        row.nom_complet || row.nom || '',
        row.matricule || '',
        row.direction_nom || row.direction || row.site_code || '',
        row.site || '',
        row.arrivee || row.heure_entree || '-',
        row.depart || row.heure_sortie || '-',
        row.nombre_pointages != null ? String(row.nombre_pointages) : '-',
        formatDuration(row.total_heures)
      ]),
      headStyles: { fillColor: [73, 101, 90], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [245, 247, 246] },
      styles: { cellPadding: 2, lineWidth: 0.1, lineColor: [220, 220, 220] },
      margin: { left: 14, right: 14 },
    });

    doc.save(`pointages_${selectedDate}.pdf`);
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
            onClick={(e) => { e.stopPropagation(); navigate(`/rh/agent/${row.matricule}`); }}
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
      header: 'Arrivee',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="text-green-600 font-medium">
          {row.arrivee || row.heure_entree || '-'}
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
          {row.depart || row.heure_sortie || '-'}
        </span>
      )
    },
    {
      key: 'nombre_pointages',
      header: 'Pointage(s)',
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
              {pointages.length} pointage(s) enregistre(s)
              <span className="text-xs text-gray-400 ml-2">- Cliquez sur une ligne pour voir les details</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <button
              onClick={handleExportExcel}
              disabled={loading || filteredPointages.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#217346' }}
              title="Exporter en Excel"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Excel
            </button>
            <button
              onClick={handleExportPDF}
              disabled={loading || filteredPointages.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#dc2626' }}
              title="Exporter en PDF"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              PDF
            </button>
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
          data={filteredPointages}
          columns={columns}
          searchableFields={['nom_complet', 'nom', 'matricule', 'site_code', 'site']}
          loading={loading}
          emptyMessage="Aucun pointage enregistre"
          pageSize={20}
          showColumnFilters={false}
          rowKey="matricule"
          expandableRowRender={(row) => (
            <PointageDetails
              matricule={row.matricule}
              date={selectedDate}
              fetchDetails={rhApi.getPointageDetails}
            />
          )}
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
        />
      </div>
    </Layout>
  );
}
