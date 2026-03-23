/**
 * Page RH - Liste complète des agents
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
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

  // Export Excel
  const handleExportExcel = () => {
    const rows = filteredAgents.map(a => ({
      'Nom Complet': a.nom_complet || '',
      'Matricule': a.matricule || '',
      'Direction': a.direction_nom || a.direction_code || '-',
      'Site': a.site || a.site_code || '-',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 20 }, { wch: 20 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Agents');
    XLSX.writeFile(wb, `agents_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Export PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(73, 101, 90);
    doc.text('Liste des agents', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    const parts = [];
    if (selectedDirection) parts.push(`Direction: ${selectedDirection}`);
    if (selectedSite) parts.push(`Site: ${selectedSite}`);
    const filterText = parts.length > 0 ? parts.join(' | ') + ' | ' : '';
    doc.text(`${filterText}${filteredAgents.length} agent(s) - ${new Date().toISOString().split('T')[0]}`, 14, 28);

    doc.autoTable({
      startY: 34,
      head: [['Nom Complet', 'Matricule', 'Direction', 'Site']],
      body: filteredAgents.map(a => [
        a.nom_complet || '',
        a.matricule || '',
        a.direction_nom || a.direction_code || '-',
        a.site || a.site_code || '-',
      ]),
      headStyles: { fillColor: [73, 101, 90], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 10 },
      bodyStyles: { fontSize: 9, textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [245, 247, 246] },
      styles: { cellPadding: 3, lineWidth: 0.1, lineColor: [220, 220, 220] },
      margin: { left: 14, right: 14 },
    });

    doc.save(`agents_${new Date().toISOString().split('T')[0]}.pdf`);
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
          Voir detail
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
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportExcel}
              disabled={loading || filteredAgents.length === 0}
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
              disabled={loading || filteredAgents.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#dc2626' }}
              title="Exporter en PDF"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              PDF
            </button>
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
                Reessayer
              </button>
            </div>
          </div>
        )}

        <DataTable
          data={filteredAgents}
          columns={columns}
          searchableFields={['nom_complet', 'matricule', 'direction_code', 'direction_nom', 'site', 'site_code']}
          loading={loading}
          emptyMessage="Aucun agent trouve"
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
