/**
 * Dashboard RH
 * Vue d'ensemble avec accès aux statistiques et listes détaillées
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { ROUTES } from '../../utils/constants';
import { rhApi } from '../../services/api';
import { extractArray, extractObject } from '../../utils/dataExtractor';
import * as XLSX from 'xlsx';

export default function RHDashboard() {
  const [stats, setStats] = useState(null);
  const [directionsStats, setDirectionsStats] = useState([]);
  const [sitesStats, setSitesStats] = useState([]);
  const [presents, setPresents] = useState([]);
  const [justificatifsCount, setJustificatifsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [directionsExpanded, setDirectionsExpanded] = useState(false);
  const [top5Expanded, setTop5Expanded] = useState(true);
  const [repartitionView, setRepartitionView] = useState('directions');
  const [repSearch, setRepSearch] = useState('');
  const [repPage, setRepPage] = useState(1);
  const [repPageSize, setRepPageSize] = useState(10);
  const [repSort, setRepSort] = useState({ key: 'taux_presence', direction: 'desc' });
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  const extractData = (response, isArray = true) => {
    if (isArray) return extractArray(response);
    return extractObject(response, 'stats');
  };

  const loadDashboard = async () => {
    try {
      setError(null);
      const [statsRes, directionsRes, sitesRes, agentsRes, justificatifsRes] = await Promise.all([
        rhApi.getGlobalStats(selectedDate).catch(() => null),
        rhApi.getStatsByDirection(selectedDate).catch(() => null),
        rhApi.getStatsBySite(selectedDate).catch(() => null),
        rhApi.getAgents({ date: selectedDate }).catch(() => null),
        rhApi.getJustificatifs({ statut: 'en_attente' }).catch(() => null)
      ]);

      const extractedStats = extractData(statsRes, false);
      if (!extractedStats || Object.keys(extractedStats).length === 0) {
        setError('Aucune donnée de statistiques disponible.');
      }
      setStats(extractedStats);

      let extractedDirections = [];
      if (directionsRes) {
        if (directionsRes.par_direction && Array.isArray(directionsRes.par_direction)) extractedDirections = directionsRes.par_direction;
        else if (directionsRes.directions?.data?.par_direction) extractedDirections = directionsRes.directions.data.par_direction;
        else if (directionsRes.data?.par_direction) extractedDirections = directionsRes.data.par_direction;
        else if (Array.isArray(directionsRes)) extractedDirections = directionsRes;
        else if (Array.isArray(directionsRes.data)) extractedDirections = directionsRes.data;
        else extractedDirections = extractArray(directionsRes, 'directions');
      }
      extractedDirections = extractedDirections.map(dir => ({
        direction_id: dir.direction_id || dir.id,
        direction_code: dir.direction_code || dir.code || 'N/A',
        direction_nom: dir.direction_nom || dir.nom || 'Sans nom',
        total_agents: dir.total_agents || dir.effectif || 0,
        presents: dir.presents || 0,
        absents: dir.absents || (dir.total_agents - dir.presents) || 0,
        taux_presence: dir.taux_presence || dir.taux || (dir.total_agents > 0 ? Math.round((dir.presents / dir.total_agents) * 100) : 0)
      }));
      setDirectionsStats(extractedDirections);

      let extractedSites = [];
      if (sitesRes) {
        if (sitesRes.par_site && Array.isArray(sitesRes.par_site)) extractedSites = sitesRes.par_site;
        else if (sitesRes.data?.par_site && Array.isArray(sitesRes.data.par_site)) extractedSites = sitesRes.data.par_site;
        else if (Array.isArray(sitesRes)) extractedSites = sitesRes;
        else if (Array.isArray(sitesRes.data)) extractedSites = sitesRes.data;
      }
      extractedSites = extractedSites.map(site => ({
        site_id: site.site_id || site.id,
        site_code: site.site_code || site.code || 'N/A',
        site_nom: site.site_nom || site.nom || 'Sans nom',
        total_agents: site.total_agents || site.effectif || 0,
        presents: site.presents || 0,
        absents: site.absents || (site.total_agents - site.presents) || 0,
        taux_presence: site.taux_presence || site.taux || (site.total_agents > 0 ? Math.round((site.presents / site.total_agents) * 100) : 0)
      }));
      setSitesStats(extractedSites);

      const agentsPresentsToday = extractData(agentsRes, true);
      setPresents(agentsPresentsToday);

      if (justificatifsRes?.counts?.en_attente !== undefined) {
        setJustificatifsCount(justificatifsRes.counts.en_attente);
      } else {
        const justificatifsList = extractData(justificatifsRes, true);
        setJustificatifsCount(justificatifsList.length);
      }
    } catch (err) {
      setError(`Erreur lors du chargement: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Données répartition filtrées, triées, paginées
  const repRawData = repartitionView === 'directions' ? directionsStats : sitesStats;

  const repFiltered = useMemo(() => {
    if (!repSearch.trim()) return repRawData;
    const s = repSearch.toLowerCase();
    return repRawData.filter(item => {
      const nom = (repartitionView === 'directions' ? item.direction_nom : item.site_nom) || '';
      const code = (repartitionView === 'directions' ? item.direction_code : item.site_code) || '';
      return nom.toLowerCase().includes(s) || code.toLowerCase().includes(s);
    });
  }, [repRawData, repSearch, repartitionView]);

  const repSorted = useMemo(() => {
    if (!repSort.key) return repFiltered;
    return [...repFiltered].sort((a, b) => {
      let aVal = a[repSort.key];
      let bVal = b[repSort.key];
      const aNum = parseFloat(aVal); const bNum = parseFloat(bVal);
      if (!isNaN(aNum) && !isNaN(bNum)) { aVal = aNum; bVal = bNum; }
      if (aVal < bVal) return repSort.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return repSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [repFiltered, repSort]);

  const repTotalPages = Math.ceil(repSorted.length / repPageSize);
  const repPaginated = useMemo(() => {
    const start = (repPage - 1) * repPageSize;
    return repSorted.slice(start, start + repPageSize);
  }, [repSorted, repPage, repPageSize]);

  const handleRepSort = (key) => {
    setRepSort(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const handleRepExport = () => {
    const source = repartitionView === 'directions' ? directionsStats : sitesStats;
    if (source.length === 0) return;
    const rows = source.map((item, i) => ({
      'N°': i + 1,
      [repartitionView === 'directions' ? 'Direction' : 'Site']: repartitionView === 'directions' ? item.direction_nom : item.site_nom,
      'Effectif': item.total_agents,
      'Présents': item.presents,
      'Absents': item.absents,
      'Taux Présence (%)': item.taux_presence
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 25 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, repartitionView === 'directions' ? 'Par Direction' : 'Par Site');
    XLSX.writeFile(wb, `repartition_${repartitionView}_${selectedDate}.xlsx`);
  };

  const getRepPageNumbers = () => {
    const pages = [];
    if (repTotalPages <= 7) { for (let i = 1; i <= repTotalPages; i++) pages.push(i); }
    else if (repPage <= 3) { for (let i = 1; i <= 4; i++) pages.push(i); pages.push('...'); pages.push(repTotalPages); }
    else if (repPage >= repTotalPages - 2) { pages.push(1); pages.push('...'); for (let i = repTotalPages - 3; i <= repTotalPages; i++) pages.push(i); }
    else { pages.push(1); pages.push('...'); pages.push(repPage - 1); pages.push(repPage); pages.push(repPage + 1); pages.push('...'); pages.push(repTotalPages); }
    return pages;
  };

  const SortIcon = ({ colKey, config }) => {
    if (config.key !== colKey) return <span className="text-gray-300 ml-1">&#8597;</span>;
    return <span className="ml-1" style={{ color: '#f39323' }}>{config.direction === 'asc' ? '▲' : '▼'}</span>;
  };

  const TauxBadge = ({ taux }) => {
    const color = taux >= 80 ? 'bg-green-50 text-green-700' : taux >= 50 ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700';
    return <span className={`inline-block min-w-[40px] px-2 py-0.5 rounded text-xs font-bold text-center ${color}`}>{taux}%</span>;
  };

  const quickActions = [
    { title: 'Justificatifs', icon: '📄', count: justificatifsCount, path: ROUTES.RH_JUSTIFICATIFS, color: '#2196F3', highlight: justificatifsCount > 0 },
    { title: 'Missions', icon: '✈️🚗', count: stats?.en_mission || 0, path: ROUTES.RH_MISSIONS, color: '#9C27B0' }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>Tableau de bord DRHAJS</h1>
            <p className="text-gray-500 mt-1">Suivi des présences et gestion des justificatifs</p>
          </div>
          <input type="date" value={selectedDate} max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-transparent" />
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">{error}</p>
              <button onClick={loadDashboard} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition shrink-0">Réessayer</button>
            </div>
          </div>
        )}

        {!loading && !error && stats && (stats.total_agents === 0 || stats.total_agents === undefined) && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
            Aucune donnée trouvée pour le {new Date(selectedDate).toLocaleDateString('fr-FR')}.
          </div>
        )}

        {/* Statistiques principales */}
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
            <StatCard title="En Mission" value={stats.en_mission || 0} icon="✈️🚗" color="#2196F3" />
          </div>
        )}

        {/* Actions rapides */}
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action) => (
            <button key={action.path} onClick={() => navigate(action.path)}
              className={`bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-all text-left ${action.highlight && action.count > 0 ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{action.icon}</span>
                  <span className="font-medium text-gray-700">{action.title}</span>
                </div>
                <span className="text-xl font-bold" style={{ color: action.color }}>{action.count}</span>
              </div>
              {action.highlight && action.count > 0 && (
                <p className="text-xs text-blue-600 mt-2">{action.count} en attente de validation</p>
              )}
            </button>
          ))}
        </div>

        {/* Répartition par direction/site - Tableau */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header section */}
          <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>Répartition</h2>
              <button onClick={() => setDirectionsExpanded(!directionsExpanded)}
                className="text-gray-400 hover:text-gray-600 transition">{directionsExpanded ? '▼' : '▶'}</button>
            </div>
            {directionsExpanded && (
              <div className="flex items-center gap-2">
                <button onClick={() => { setRepartitionView('directions'); setRepPage(1); setRepSearch(''); }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${repartitionView === 'directions' ? 'text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  style={repartitionView === 'directions' ? { backgroundColor: '#49655a' } : {}}>
                  Directions ({directionsStats.length})
                </button>
                <button onClick={() => { setRepartitionView('sites'); setRepPage(1); setRepSearch(''); }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${repartitionView === 'sites' ? 'text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  style={repartitionView === 'sites' ? { backgroundColor: '#49655a' } : {}}>
                  Sites ({sitesStats.length})
                </button>
              </div>
            )}
          </div>

          {directionsExpanded && (
            <>
              {/* Barre recherche + contrôles */}
              <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input type="text" value={repSearch}
                      onChange={(e) => { setRepSearch(e.target.value); setRepPage(1); }}
                      placeholder={`Rechercher ${repartitionView === 'directions' ? 'une direction' : 'un site'}...`}
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:border-transparent" />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {repSearch && (
                      <button onClick={() => { setRepSearch(''); setRepPage(1); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">{repSorted.length} résultat(s)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Afficher</span>
                    <select value={repPageSize} onChange={(e) => { setRepPageSize(parseInt(e.target.value)); setRepPage(1); }}
                      className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
                      {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <span className="text-gray-500">lignes</span>
                  </div>
                  {repRawData.length > 0 && (
                    <button onClick={handleRepExport}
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
              ) : repPaginated.length === 0 ? (
                <div className="p-12 text-center text-gray-400">Aucune donnée disponible</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ backgroundColor: '#49655a' }}>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider w-12">#</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                          onClick={() => handleRepSort(repartitionView === 'directions' ? 'direction_nom' : 'site_nom')}>
                          {repartitionView === 'directions' ? 'Direction' : 'Site'}
                          <SortIcon colKey={repartitionView === 'directions' ? 'direction_nom' : 'site_nom'} config={repSort} />
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                          onClick={() => handleRepSort('total_agents')}>
                          Effectif <SortIcon colKey="total_agents" config={repSort} />
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                          onClick={() => handleRepSort('presents')}>
                          Présents <SortIcon colKey="presents" config={repSort} />
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                          onClick={() => handleRepSort('absents')}>
                          Absents <SortIcon colKey="absents" config={repSort} />
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider cursor-pointer"
                          onClick={() => handleRepSort('taux_presence')}>
                          Taux <SortIcon colKey="taux_presence" config={repSort} />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider" style={{ minWidth: '200px' }}>
                          Répartition
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {repPaginated.map((item, i) => {
                        const idx = (repPage - 1) * repPageSize + i + 1;
                        const nom = repartitionView === 'directions' ? item.direction_nom : item.site_nom;
                        const total = item.total_agents || 0;
                        const presentsWidth = total > 0 ? (item.presents / total) * 100 : 0;
                        return (
                          <tr key={item.direction_id || item.site_id || i}
                            className={`border-b border-gray-50 hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                            <td className="px-4 py-3 text-sm text-gray-400 font-medium">{idx}</td>
                            <td className="px-4 py-3">
                              <span className="font-semibold text-gray-900 text-sm">{nom}</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-700">{total}</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${item.presents > 0 ? 'bg-green-50 text-green-700' : 'text-gray-400'}`}>{item.presents}</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-block min-w-[28px] px-2 py-0.5 rounded text-xs font-bold ${item.absents > 0 ? 'bg-red-50 text-red-700' : 'text-gray-400'}`}>{item.absents}</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <TauxBadge taux={item.taux_presence} />
                            </td>
                            <td className="px-4 py-3">
                              <div className="relative h-5 rounded-full overflow-hidden bg-gray-200">
                                {item.presents > 0 && (
                                  <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-700"
                                    style={{ width: `${presentsWidth}%` }}>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {repTotalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm text-gray-500">
                    {((repPage - 1) * repPageSize) + 1} - {Math.min(repPage * repPageSize, repSorted.length)} sur <span className="font-medium">{repSorted.length}</span>
                  </p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setRepPage(1)} disabled={repPage === 1}
                      className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&laquo;</button>
                    <button onClick={() => setRepPage(p => Math.max(1, p - 1))} disabled={repPage === 1}
                      className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&lsaquo;</button>
                    {getRepPageNumbers().map((page, i) =>
                      page === '...' ? (
                        <span key={`dots-${i}`} className="px-2 py-1.5 text-gray-400 text-sm">...</span>
                      ) : (
                        <button key={page} onClick={() => setRepPage(page)}
                          className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${repPage === page ? 'text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
                          style={repPage === page ? { backgroundColor: '#49655a' } : {}}>{page}</button>
                      )
                    )}
                    <button onClick={() => setRepPage(p => Math.min(repTotalPages, p + 1))} disabled={repPage === repTotalPages}
                      className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&rsaquo;</button>
                    <button onClick={() => setRepPage(repTotalPages)} disabled={repPage === repTotalPages}
                      className="px-2 py-1.5 rounded-md text-sm font-medium disabled:opacity-30 hover:bg-gray-100 transition text-gray-600">&raquo;</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Graphiques globaux */}
        {stats && stats.total_agents > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Donut Chart Présence */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>Répartition Présence/Absence</h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#4CAF50" strokeWidth="20"
                      strokeDasharray={`${((stats.presents || 0) / stats.total_agents) * 251.2} 251.2`}
                      className="transition-all duration-1000" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: '#49655a' }}>{stats.taux_presence || 0}%</span>
                    <span className="text-xs text-gray-500">Présence</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span className="text-sm text-gray-600">Présents: {stats.presents || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-200"></span>
                  <span className="text-sm text-gray-600">Absents: {stats.absents || 0}</span>
                </div>
              </div>
            </div>

            {/* Top 5 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <h3 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                  Top 5 - {repartitionView === 'directions' ? 'Directions' : 'Sites'}
                </h3>
                <button onClick={() => setTop5Expanded(!top5Expanded)}
                  className="text-gray-400 hover:text-gray-600 transition">{top5Expanded ? '▼' : '▶'}</button>
              </div>
              {top5Expanded && (
                <div className="space-y-3">
                  {[...(repartitionView === 'directions' ? directionsStats : sitesStats)]
                    .sort((a, b) => (b.taux_presence || 0) - (a.taux_presence || 0))
                    .slice(0, 5)
                    .map((item, index) => {
                      const nom = repartitionView === 'directions' ? item.direction_nom : item.site_nom;
                      const effectif = item.total_agents || 0;
                      return (
                        <div key={item.direction_id || item.site_id || index} className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#49655a' }}>
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-sm font-medium text-gray-700">{nom}</span>
                                <span className="text-xs text-blue-600 font-semibold ml-2">(Effectif: {effectif})</span>
                              </div>
                              <span className="text-sm font-bold" style={{ color: '#4CAF50' }}>{item.taux_presence || 0}%</span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-green-500 rounded-full transition-all duration-500"
                                style={{ width: `${item.taux_presence || 0}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
