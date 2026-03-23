/**
 * Page RH - Agents en mission
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';
import { extractArray } from '../../utils/dataExtractor';

export default function RHMissions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Fonction pour formater l'heure
  const formatTime = (timeString) => {
    if (!timeString) return '-';
    try {
      if (timeString.includes(':')) {
        const parts = timeString.split(':');
        return `${parts[0]}h${parts[1]}`;
      }
      return timeString;
    } catch {
      return timeString;
    }
  };

  // Fonction pour formater date et heure combinees
  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      const dateFormatted = date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      if (hours === '00' && minutes === '00') {
        return dateFormatted;
      }
      return `${dateFormatted} ${hours}h${minutes}`;
    } catch {
      return dateString;
    }
  };

  useEffect(() => {
    loadMissions();
  }, [selectedDate]);

  const loadMissions = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getMissions(selectedDate).catch(() => null);
      const extractedMissions = extractArray(res, 'missions');
      setMissions(extractedMissions);
    } catch (err) {
      console.error('RHMissions - Erreur:', err);
      setMissions([]);
    } finally {
      setLoading(false);
    }
  };

  // Export Excel
  const handleExportExcel = () => {
    if (missions.length === 0) return;
    const rows = missions.map(row => ({
      'Agent': row.nom_agent || '',
      'Matricule': row.matricule || '',
      'Objet': row.objet || '',
      'Lieu': row.lieu || '',
      'Date Debut': formatDateTime(row.date_debut),
      'Date Fin': formatDateTime(row.date_fin)
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 28 }, { wch: 14 }, { wch: 35 }, { wch: 22 }, { wch: 18 }, { wch: 18 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Missions');
    XLSX.writeFile(wb, `missions_${selectedDate}.xlsx`);
  };

  // Export PDF
  const handleExportPDF = () => {
    if (missions.length === 0) return;
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(16);
    doc.setTextColor(73, 101, 90);
    doc.text('Agents en mission', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(`Date : ${selectedDate}  |  ${missions.length} agent(s)`, 14, 26);

    doc.autoTable({
      startY: 32,
      head: [['Agent', 'Matricule', 'Objet', 'Lieu', 'Debut', 'Fin']],
      body: missions.map(row => [
        row.nom_agent || '',
        row.matricule || '',
        row.objet || '',
        row.lieu || '',
        formatDateTime(row.date_debut),
        formatDateTime(row.date_fin)
      ]),
      headStyles: { fillColor: [73, 101, 90], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [245, 247, 246] },
      styles: { cellPadding: 3, lineWidth: 0.1, lineColor: [220, 220, 220] },
      margin: { left: 14, right: 14 },
    });

    doc.save(`missions_${selectedDate}.pdf`);
  };

  const columns = [
    {
      key: 'nom_agent',
      header: 'Agent',
      sortable: true,
      render: (row) => <span className="font-medium">{row.nom_agent}</span>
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
      render: (row) => <span>{row.objet}</span>
    },
    {
      key: 'lieu',
      header: 'Lieu',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.lieu}</span>
    },
    {
      key: 'date_debut',
      header: 'Debut',
      align: 'center',
      sortable: true,
      render: (row) => <span className="text-green-600 font-medium">{formatDateTime(row.date_debut)}</span>
    },
    {
      key: 'date_fin',
      header: 'Fin',
      align: 'center',
      sortable: true,
      render: (row) => <span className="text-red-600 font-medium">{formatDateTime(row.date_fin)}</span>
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
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Agents en mission
            </h1>
            <p className="text-gray-500 mt-1">{missions.length} agent(s) en mission</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
            {missions.length > 0 && (
              <>
                <button
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors"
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
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors"
                  style={{ backgroundColor: '#dc2626' }}
                  title="Exporter en PDF"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  PDF
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={missions}
          columns={columns}
          searchableFields={['nom_agent', 'matricule', 'objet', 'lieu']}
          loading={loading}
          emptyMessage="Aucune mission en cours"
          pageSize={15}
          showColumnFilters={false}
          onRowClick={(row) => navigate(`/rh/agent/${row.matricule}`)}
        />
      </div>
    </Layout>
  );
}
