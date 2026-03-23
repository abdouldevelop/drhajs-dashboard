/**
 * Page RH - Statistiques détaillées
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { rhApi } from '../../services/api';
import * as XLSX from 'xlsx';

export default function RHStats() {
  const [stats, setStats] = useState(null);
  const [directionsStats, setDirectionsStats] = useState([]);
  const [sitesStats, setSitesStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Recherche, tri, pagination pour directions
  const [dirSearch, setDirSearch] = useState('');
  const [dirSort, setDirSort] = useState({ key: 'taux_presence', direction: 'desc' });
  const [dirPage, setDirPage] = useState(1);
  const [dirPageSize, setDirPageSize] = useState(10);

  // Recherche, tri, pagination pour sites
  const [siteSearch, setSiteSearch] = useState('');
  const [siteSort, setSiteSort] = useState({ key: 'taux_presence', direction: 'desc' });
  const [sitePage, setSitePage] = useState(1);
  const [sitePageSize, setSitePageSize] = useState(10);

  useEffect(() => {
    loadStats();
  }, [selectedDate]);

  const extractData = (response, isArray = true) => {
    if (!response) return isArray ? [] : null;
    if (isArray) {
      if (Array.isArray(response)) return response;
      if (Array.isArray(response.data)) return response.data;
      return [];
    } else {
      if (response.stats && typeof response.stats === 'object') return response.stats;
      if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) return response.data;
      if (response.total_agents !== undefined || response.presents !== undefined) return response;
      if (typeof response === 'object' && !Array.isArray(response)) return response;
      return null;
    }
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, directionsRes, sitesRes] = await Promise.all([
        rhApi.getGlobalStats(selectedDate).catch(() => null),
        rhApi.getStatsByDirection(selectedDate).catch(() => null),
        rhApi.getStatsBySite(selectedDate).catch(() => null)
      ]);

      setStats(extractData(statsRes, false));
      setDirectionsStats(extractData(directionsRes, true));
      setSitesStats(extractData(sitesRes, true));
    } catch (err) {
      console.error('Stats error:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  // --- Directions : filtrage, tri, pagination ---
  const dirFiltered = useMemo(() => {
    if (!dirSearch.trim()) return directionsStats;
    const s = dirSearch.toLowerCase();
    return directionsStats.filter(d =>
      (d.direction_nom || d.nom || '').toLowerCase().includes(s) ||
      (d.direction_code || d.code || '').toLowerCase().includes(s)
    );
  }, [directionsStats, dirSearch]);

  const dirSorted = useMemo(() => {
    if (!dirSort.key) return dirFiltered;
    return [...dirFiltered].sort((a, b) => {
      let aV = a[dirSort.key]; let bV = b[dirSort.key];
      const aN = parseFloat(aV); const bN = parseFloat(bV);
      if (!isNaN(aN) && !isNaN(bN)) { aV = aN; bV = bN; }
      if (aV < bV) return dirSort.direction === 'asc' ? -1 : 1;
      if (aV > bV) return dirSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [dirFiltered, dirSort]);

  const dirTotalPages = Math.ceil(dirSorted.length / dirPageSize);
  const dirPaginated = useMemo(() => {
    const s = (dirPage - 1) * dirPageSize;
    return dirSorted.slice(s, s + dirPageSize);
  }, [dirSorted, dirPage, dirPageSize]);

  // --- Sites : filtrage, tri, pagination ---
  const siteFiltered = useMemo(() => {
    if (!siteSearch.trim()) return sitesStats;
    const s = siteSearch.toLowerCase();
    return sitesStats.filter(st =>
      (st.site_nom || st.nom || '').toLowerCase().includes(s) ||
      (st.site_code || st.code || '').toLowerCase().includes(s)
    );
  }, [sitesStats, siteSearch]);

  const siteSorted = useMemo(() => {
    if (!siteSort.key) return siteFiltered;
    return [...siteFiltered].sort((a, b) => {
      let aV = a[siteSort.key]; let bV = b[siteSort.key];
      const aN = parseFloat(aV); const bN = parseFloat(bV);
      if (!isNaN(aN) && !isNaN(bN)) { aV = aN; bV = bN; }
      if (aV < bV) return siteSort.direction === 'asc' ? -1 : 1;
      if (aV > bV) return siteSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [siteFiltered, siteSort]);

  const siteTotalPages = Math.ceil(siteSorted.length / sitePageSize);
  const sitePaginated = useMemo(() => {
    const s = (sitePage - 1) * sitePageSize;
    return siteSorted.slice(s, s + sitePageSize);
  }, [siteSorted, sitePage, sitePageSize]);

  // Sort handlers
  const handleDirSort = (key) => {
    setDirSort(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };
  const handleSiteSort = (key) => {
    setSiteSort(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  // Export Excel
  const handleExport = (type) => {
    const source = type === 'directions' ? directionsStats : sitesStats;
    if (source.length === 0) return;
    const rows = source.map((item, i) => ({
      'N°': i + 1,
      [type === 'directions' ? 'Direction' : 'Site']: type === 'directions' ? (item.direction_nom || item.nom) : (item.site_nom || item.nom),
      'Code': type === 'directions' ? (item.direction_code || item.code) : (item.site_code || item.code),
      'Total': item.total_agents || item.effectif || 0,
      'Présents': item.presents || 0,
      'Absents': item.absents || 0,
      'Retards': item.retards || 0,
      'Missions': item.en_mission || 0,
      'Taux Présence (%)': item.taux_presence || item.taux || 0
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 25 }, { wch: 10 }, { wch: 8 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type === 'directions' ? 'Par Direction' : 'Par Site');
    XLSX.writeFile(wb, `stats_${type}_${selectedDate}.xlsx`);
  };

  // Pagination helper
  const getPageNumbers = (current, total) => {
    const pages = [];
    if (total <= 7) { for (let i = 1; i <= total; i++) pages.push(i); }
    else if (current <= 3) { for (let i = 1; i <= 4; i++) pages.push(i); pages.push('...'); pages.push(total); }
    else if (current >= total - 2) { pages.push(1); pages.push('...'); for (let i = total - 3; i <= total; i++) pages.push(i); }
    else { pages.push(1); pages.push('...'); pages.push(current - 1); pages.push(current); pages.push(current + 1); pages.push('...'); pages.push(total); }
    return pages;
  };

  const SortIcon = ({ colKey, config }) => {
    if (config.key !== colKey) return <span className="text-white/40 ml-1">&#8597;</span>;
    return <span className="ml-1" style={{ color: '#f39323' }}>{config.direction === 'asc' ? '▲' : '▼'}</span>;
  };

  const TauxBadge = ({ taux }) => {
    const color = taux >= 80 ? 'bg-green-50 text-green-700' : taux >= 50 ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700';
    return <span className={`inline-block min-w-[40px] px-2 py-0.5 rounded text-xs font-bold text-center ${color}`}>{taux}%</span>;
  };

  // Composant tableau réutilisable
  const StatsTable = ({ title, data: tableData, paginated, sorted, totalPages: tp, currentPage: cp, setPage, pageSize: ps, setPageSize: setPs, search: searchVal, setSearch: setSearchVal, sortConfig: sc, handleSort: hs, type, placeholder }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <input type="text" value={searchVal}
              onChange={(e) => { setSearchVal(e.target.value); setPage(1); }}
              placeholder={placeholder}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ '--tw-ring-color': '#49655a33' }} />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchVal && (
              <button onClick={() => { setSearchVal(''); setPage(1); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <span className="text-sm text-gray-500">{sorted.length} résultat(s)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Afficher</span>
            <select value={ps} onChange={(e) => { setPs(parseInt(e.target.value)); setPage(1); }}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
              {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="text-gray-500">lignes</span>
          </div>
          {tableData.length > 0 && (
            <button onClick={() => handleExport(type)}
              className="px-3 py-1.5 rounded-lg font-medium text-sm hover:opacity-90 transition text-white"
              style={{ backgroundColor: '#217346' }}>
              Export Excel
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
          <p className="mt-3 text-gray-500">Chargement...</p>
        </div>
      ) : paginated.length === 0 ? (
        <div className="p-12 text-center text-gray-400">Aucune donnée disponible</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#49655a' }}>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider w-12">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs(type === 'directions' ? 'direction_nom' : 'site_nom')}>
                  {type === 'directions' ? 'Direction' : 'Site'}
                  <SortIcon colKey={type === 'directions' ? 'direction_nom' : 'site_nom'} config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('total_agents')}>
                  Total <SortIcon colKey="total_agents" config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('presents')}>
                  Présents <SortIcon colKey="presents" config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('absents')}>
                  Absents <SortIcon colKey="absents" config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('retards')}>
                  Retards <SortIcon colKey="retards" config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('en_mission')}>
                  Missions <SortIcon colKey="en_mission" config={sc} />
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                  onClick={() => hs('taux_presence')}>
                  Taux <SortIcon colKey="taux_presence" config={sc} />
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((item, i) => {
                const idx = (cp - 1) * ps + i + 1;
                const nom = type === 'directions' ? (item.direction_nom || item.nom) : (item.site_nom || item.nom);
                const code = type === 'directions' ? (item.direction_code || item.code) : (item.site_code || item.code);
                return (
                  <tr key={item.direction_id || item.site_code || item.code || i}
                    className={`border-b border-gray-50 hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-3 text-sm text-gray-400 font-medium">{idx}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900 text-sm">{nom || '-'}</div>
                      <div className="text-xs text-gray-400">{code}</div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-700">
                        {item.total_agents || item.effectif || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${(item.presents || 0) > 0 ? 'bg-green-50 text-green-700' : 'text-gray-400'}`}>
                        {item.presents || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${(item.absents || 0) > 0 ? 'bg-red-50 text-red-700' : 'text-gray-400'}`}>
                        {item.absents || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${(item.retards || 0) > 0 ? 'bg-orange-50 text-orange-700' : 'text-gray-400'}`}>
                        {item.retards || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${(item.en_mission || 0) > 0 ? 'bg-blue-50 text-blue-700' : 'text-gray-400'}`}>
                        {item.en_mission || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <TauxBadge taux={item.taux_presence || item.taux || 0} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {tp > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {((cp - 1) * ps) + 1} - {Math.min(cp * ps, sorted.length)} sur <span className="font-medium">{sorted.length}</span>
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(1)} disabled={cp === 1}
              className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&laquo;</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={cp === 1}
              className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&lsaquo;</button>
            {getPageNumbers(cp, tp).map((page, idx) =>
              page === '...' ? (
                <span key={`dots-${idx}`} className="px-2 py-1.5 text-gray-400 text-sm">...</span>
              ) : (
                <button key={page} onClick={() => setPage(page)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${cp === page ? 'text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
                  style={cp === page ? { backgroundColor: '#49655a' } : {}}>{page}</button>
              )
            )}
            <button onClick={() => setPage(p => Math.min(tp, p + 1))} disabled={cp === tp}
              className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&rsaquo;</button>
            <button onClick={() => setPage(tp)} disabled={cp === tp}
              className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&raquo;</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Statistiques détaillées</h1>
            <p className="text-gray-500 mt-1">Analyse des présences et performances</p>
          </div>
          <div className="flex items-center gap-3">
            <input type="date" value={selectedDate} max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-transparent" />
            <button onClick={loadStats}
              className="px-4 py-2 rounded-lg text-white font-medium text-sm hover:opacity-90 transition"
              style={{ backgroundColor: '#49655a' }}>
              Actualiser
            </button>
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">{error}</p>
              <button onClick={loadStats} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition shrink-0">Réessayer</button>
            </div>
          </div>
        )}

        {/* Statistiques globales */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Total Agents" value={stats.total_agents || 0} icon="👥" color="#49655a" />
            <StatCard title="Présents" value={stats.presents || 0} icon="✅" color="#4CAF50" subtitle={`Taux: ${stats.taux_presence || 0}%`} />
            <StatCard title="Absents" value={stats.absents || 0} icon="❌" color="#c62828" subtitle={`${stats.absents_justifies || 0} justifié(s)`} />
            <StatCard title="Retards" value={stats.retards || 0} icon="⏰" color="#f39323" />
            <StatCard title="En mission" value={stats.en_mission || 0} icon="✈️🚗" color="#9C27B0" />
          </div>
        )}

        {/* Statistiques par direction */}
        <div>
          <h2 className="text-lg font-semibold mb-3" style={{ color: '#49655a' }}>Statistiques par Direction</h2>
          <StatsTable
            title="Par Direction"
            data={directionsStats}
            paginated={dirPaginated}
            sorted={dirSorted}
            totalPages={dirTotalPages}
            currentPage={dirPage}
            setPage={setDirPage}
            pageSize={dirPageSize}
            setPageSize={setDirPageSize}
            search={dirSearch}
            setSearch={setDirSearch}
            sortConfig={dirSort}
            handleSort={handleDirSort}
            type="directions"
            placeholder="Rechercher une direction..."
          />
        </div>

        {/* Statistiques par site */}
        <div>
          <h2 className="text-lg font-semibold mb-3" style={{ color: '#49655a' }}>Statistiques par Site</h2>
          <StatsTable
            title="Par Site"
            data={sitesStats}
            paginated={sitePaginated}
            sorted={siteSorted}
            totalPages={siteTotalPages}
            currentPage={sitePage}
            setPage={setSitePage}
            pageSize={sitePageSize}
            setPageSize={setSitePageSize}
            search={siteSearch}
            setSearch={setSiteSearch}
            sortConfig={siteSort}
            handleSort={handleSiteSort}
            type="sites"
            placeholder="Rechercher un site..."
          />
        </div>
      </div>
    </Layout>
  );
}
