/**
 * Page RH - Bilan de Presence par Periode
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import { rhApi } from '../../services/api';
import * as XLSX from 'xlsx';

export default function RHBilanPresence() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [dateDebut, setDateDebut] = useState(firstDayOfMonth.toISOString().split('T')[0]);
  const [dateFin, setDateFin] = useState(today.toISOString().split('T')[0]);
  const [matricule, setMatricule] = useState('');

  // Recherche et pagination
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const loadData = async () => {
    if (!dateDebut || !dateFin) {
      setError('Veuillez selectionner une periode');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const result = await rhApi.getBilanPresence(dateDebut, dateFin, matricule || null);
      if (result.success) {
        setData(result.data || []);
      } else {
        setError(result.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors du chargement des donnees');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  // Filtrage
  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const s = search.toLowerCase();
    return data.filter(row =>
      row.nom_complet?.toLowerCase().includes(s) ||
      row.matricule?.toLowerCase().includes(s) ||
      row.direction?.toLowerCase().includes(s)
    );
  }, [data, search]);

  // Tri
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      // Tenter le tri numerique
      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);
      if (!isNaN(aNum) && !isNaN(bNum)) { aVal = aNum; bVal = bNum; }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Export Excel
  const handleExport = () => {
    if (data.length === 0) return;

    const rows = data.map((row, i) => ({
      'N': i + 1,
      'Matricule': row.matricule,
      'Nom Complet': row.nom_complet,
      'Direction': row.direction || '',
      'Jrs Ouvres': parseInt(row.jours_ouvres) || '',
      'Hrs Prevues': row.heures_prevues ? parseFloat(row.heures_prevues).toFixed(1) : '',
      'Jours Travailles': parseInt(row.jours_travailles),
      'Heures Travail': parseFloat(row.heures_travail).toFixed(1),
      'Heures Absence': parseInt(row.heures_absence),
      'Retards': parseInt(row.nombre_retards),
      'Taux Hrs %': row.taux_presence_heures ? parseFloat(row.taux_presence_heures).toFixed(1) : ''
    }));

    const ws = XLSX.utils.json_to_sheet(rows);

    // Largeurs de colonnes
    ws['!cols'] = [
      { wch: 5 }, { wch: 14 }, { wch: 30 }, { wch: 12 },
      { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 10 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bilan Presence');
    XLSX.writeFile(wb, `bilan_presence_${dateDebut}_${dateFin}.xlsx`);
  };

  // Generation des numeros de page
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...'); pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1); pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1); pages.push('...');
        pages.push(currentPage - 1); pages.push(currentPage); pages.push(currentPage + 1);
        pages.push('...'); pages.push(totalPages);
      }
    }
    return pages;
  };

  const SortIcon = ({ colKey }) => {
    if (sortConfig.key !== colKey) return <span className="text-gray-300 ml-1">&#8597;</span>;
    return <span className="ml-1" style={{ color: '#f39323' }}>{sortConfig.direction === 'asc' ? '\u25B2' : '\u25BC'}</span>;
  };

  return (
    <Layout>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Bilan de Presence</h1>
          <p className="text-gray-500 mt-1">Statistiques de presence par periode</p>
        </div>

        {/* Filtres periode */}
        <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date debut</label>
              <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)}
                max={today.toISOString().split('T')[0]}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:border-transparent" style={{ '--tw-ring-color': '#49655a33' }}
                required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
              <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)}
                max={today.toISOString().split('T')[0]}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:border-transparent"
                required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Matricule (optionnel)</label>
              <input type="text" value={matricule} onChange={(e) => setMatricule(e.target.value)}
                placeholder="Ex: 01234A56"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:border-transparent" />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" disabled={loading}
                className="flex-1 px-4 py-2 rounded-lg text-white font-medium hover:opacity-90 disabled:opacity-50 transition"
                style={{ backgroundColor: '#49655a' }}>
                {loading ? 'Chargement...' : 'Rechercher'}
              </button>
              {data.length > 0 && (
                <button type="button" onClick={handleExport}
                  className="px-4 py-2 rounded-lg font-medium hover:opacity-90 transition text-white"
                  style={{ backgroundColor: '#217346' }}>
                  Export Excel
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
        )}

        {/* Tableau */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Barre recherche + pagination haut */}
          <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <input type="text" value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  placeholder="Rechercher un agent..."
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:border-transparent"
                  style={{ '--tw-ring-color': '#49655a33' }} />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {search && (
                  <button onClick={() => { setSearch(''); setCurrentPage(1); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              <span className="text-sm text-gray-500">{sortedData.length} agent(s)</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500">Afficher</span>
              <select value={pageSize} onChange={(e) => { setPageSize(parseInt(e.target.value)); setCurrentPage(1); }}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
                {[10, 20, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span className="text-gray-500">lignes</span>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
              <p className="mt-3 text-gray-500">Chargement...</p>
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Aucune donnee pour cette periode</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: '#49655a' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider w-12">#</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('nom_complet')}>
                      Agent <SortIcon colKey="nom_complet" />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('direction')}>
                      Direction <SortIcon colKey="direction" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('jours_ouvres')}>
                      Jrs Ouv. <SortIcon colKey="jours_ouvres" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('jours_travailles')}>
                      Jrs Trav. <SortIcon colKey="jours_travailles" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('heures_prevues')}>
                      Hrs Prev. <SortIcon colKey="heures_prevues" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('heures_travail')}>
                      Hrs Trav. <SortIcon colKey="heures_travail" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('nombre_retards')}>
                      Retards <SortIcon colKey="nombre_retards" />
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer" onClick={() => handleSort('taux_presence_heures')}>
                      Taux Hrs <SortIcon colKey="taux_presence_heures" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((row, i) => {
                    const idx = (currentPage - 1) * pageSize + i + 1;
                    return (
                      <tr key={row.matricule || i} className={`border-b border-gray-50 hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                        <td className="px-4 py-3 text-sm text-gray-400 font-medium">{idx}</td>
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-semibold text-gray-900 text-sm">{row.nom_complet}</div>
                            <div className="text-xs text-gray-400">{row.matricule}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">{row.direction || '-'}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm text-gray-600">{row.jours_ouvres || '-'}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${parseInt(row.jours_travailles) > 0 ? 'bg-green-50 text-green-700' : 'text-gray-400'}`}>
                            {row.jours_travailles}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm text-gray-600">{row.heures_prevues ? `${parseFloat(row.heures_prevues).toFixed(0)}h` : '-'}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm font-semibold text-gray-700">{parseFloat(row.heures_travail).toFixed(1)}h</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${parseInt(row.nombre_retards) > 0 ? 'bg-orange-50 text-orange-700' : 'text-gray-400'}`}>
                            {row.nombre_retards}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.taux_presence_heures != null ? (
                            <span className={`inline-block min-w-[40px] px-2 py-0.5 rounded text-xs font-bold ${
                              parseFloat(row.taux_presence_heures) >= 90 ? 'bg-green-50 text-green-700' :
                              parseFloat(row.taux_presence_heures) >= 70 ? 'bg-yellow-50 text-yellow-700' :
                              'bg-red-50 text-red-700'
                            }`}>
                              {parseFloat(row.taux_presence_heures).toFixed(0)}%
                            </span>
                          ) : <span className="text-gray-400">-</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-sm text-gray-500">
                {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, sortedData.length)} sur <span className="font-medium">{sortedData.length}</span> agents
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}
                  className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">
                  &laquo;
                </button>
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                  className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">
                  &lsaquo;
                </button>

                {getPageNumbers().map((page, i) =>
                  page === '...' ? (
                    <span key={`dots-${i}`} className="px-2 py-1.5 text-gray-400 text-sm">...</span>
                  ) : (
                    <button key={page} onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${currentPage === page ? 'text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
                      style={currentPage === page ? { backgroundColor: '#49655a' } : {}}>
                      {page}
                    </button>
                  )
                )}

                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                  className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">
                  &rsaquo;
                </button>
                <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}
                  className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">
                  &raquo;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
