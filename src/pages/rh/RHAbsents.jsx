/**
 * Page RH - Liste des absents
 */

import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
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

  // Filtrer les donnees par direction et site selectionnes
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

  // Export Excel
  const handleExportExcel = () => {
    const rows = filteredAbsents.map(a => ({
      'Agent': a.nom_complet || '',
      'Matricule': a.matricule || '',
      'Direction': a.direction_nom || a.direction_code || '-',
      'Site': a.site || '-',
      'Statut': a.type_absence === 'justifiee' ? 'Justifiee' : 'Non justifiee',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 20 }, { wch: 20 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Absents');
    const suffix = [selectedDate, selectedDirection, selectedSite].filter(Boolean).join('_').replace(/[^a-zA-Z0-9_-]/g, '');
    XLSX.writeFile(wb, `absences_${suffix}.xlsx`);
  };

  // Export PDF
  const handleExportPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(16);
    doc.setTextColor(73, 101, 90);
    doc.text('Liste des agents absents', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    const parts = [`Date : ${selectedDate}`];
    if (selectedDirection) parts.push(`Direction : ${selectedDirection}`);
    if (selectedSite) parts.push(`Site : ${selectedSite}`);
    parts.push(`Total : ${filteredAbsents.length} absent(s)`);
    doc.text(parts.join('  |  '), 14, 28);

    doc.autoTable({
      startY: 34,
      head: [['Agent', 'Matricule', 'Direction', 'Site', 'Statut']],
      body: filteredAbsents.map(a => [
        a.nom_complet || '',
        a.matricule || '',
        a.direction_nom || a.direction_code || '-',
        a.site || '-',
        a.type_absence === 'justifiee' ? 'Justifiee' : 'Non justifiee',
      ]),
      headStyles: { fillColor: [73, 101, 90], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 10 },
      bodyStyles: { fontSize: 9, textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [245, 247, 246] },
      styles: { cellPadding: 3, lineWidth: 0.1, lineColor: [220, 220, 220] },
      margin: { left: 14, right: 14 },
    });

    const suffix = [selectedDate, selectedDirection, selectedSite].filter(Boolean).join('_').replace(/[^a-zA-Z0-9_-]/g, '');
    doc.save(`absences_${suffix}.pdf`);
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
      key: 'type_absence',
      header: 'Statut',
      sortable: true,
      render: (row) => {
        const isJustifiee = row.type_absence === 'justifiee';
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isJustifiee
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {isJustifiee ? 'Justifiee' : 'Non justifiee'}
          </span>
        );
      }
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
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={handleExportExcel}
              disabled={loading || filteredAbsents.length === 0}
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
              disabled={loading || filteredAbsents.length === 0}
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
