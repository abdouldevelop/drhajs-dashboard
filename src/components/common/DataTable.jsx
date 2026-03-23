/**
 * Composant DataTable réutilisable
 * Design harmonisé : header vert (#49655a), recherche SVG, pagination verte, zebra striping
 */

import React, { useState, useMemo } from 'react';

const PAGE_SIZE_OPTIONS = [5, 10, 15, 25, 50, 100];

export default function DataTable({
  data = [],
  columns = [],
  searchableFields = [],
  pageSize: defaultPageSize = 10,
  loading = false,
  emptyMessage = 'Aucune donnée',
  onRowClick = null,
  showColumnFilters = true,
  extraFilters = null,
  expandableRowRender = null,
  rowKey = null
}) {
  const [search, setSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Filtrer les données selon la recherche globale + filtres par colonne
  const filteredData = useMemo(() => {
    let result = data;

    if (search.trim()) {
      const searchLower = search.toLowerCase();
      result = result.filter(item =>
        searchableFields.some(field => {
          const value = getNestedValue(item, field);
          return value?.toString().toLowerCase().includes(searchLower);
        })
      );
    }

    const activeFilters = Object.entries(columnFilters).filter(([, val]) => val.trim());
    if (activeFilters.length > 0) {
      result = result.filter(item =>
        activeFilters.every(([key, filterValue]) => {
          const value = getNestedValue(item, key);
          if (value === null || value === undefined) return false;
          return value.toString().toLowerCase().includes(filterValue.toLowerCase());
        })
      );
    }

    return result;
  }, [data, search, searchableFields, columnFilters]);

  // Trier les données
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      const aNum = parseFloat(aValue);
      const bNum = parseFloat(bValue);
      if (!isNaN(aNum) && !isNaN(bNum)) {
        if (aNum < bNum) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aNum > bNum) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleColumnFilterChange = (key, value) => {
    setColumnFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const hasActiveColumnFilters = Object.values(columnFilters).some(v => v.trim());

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const filterableColumns = columns.filter(col => col.sortable && col.key !== 'actions');

  const SortIcon = ({ colKey }) => {
    if (sortConfig.key !== colKey) return <span className="text-white/40 ml-1">&#8597;</span>;
    return <span className="ml-1" style={{ color: '#f39323' }}>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Barre recherche + contrôles */}
      <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          {searchableFields.length > 0 && (
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Rechercher..."
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ '--tw-ring-color': '#49655a33' }}
              />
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
          )}

          {extraFilters}

          <span className="text-sm text-gray-500">
            {sortedData.length} résultat(s)
            {hasActiveColumnFilters && (
              <button
                onClick={() => { setColumnFilters({}); setCurrentPage(1); }}
                className="ml-2 text-red-500 hover:text-red-700 underline text-xs"
              >
                Effacer filtres
              </button>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Afficher</span>
          <select value={pageSize} onChange={handlePageSizeChange}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
            {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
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
        <div className="p-12 text-center text-gray-400">{emptyMessage}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#49655a' }}>
                {expandableRowRender && <th className="w-8 px-2"></th>}
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider whitespace-nowrap ${
                      col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'
                    } ${col.sortable ? 'cursor-pointer select-none' : ''}`}
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    <div className={`flex items-center gap-1 ${col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : ''}`}>
                      {col.header}
                      {col.sortable && <SortIcon colKey={col.key} />}
                    </div>
                  </th>
                ))}
              </tr>
              {/* Filtres par colonne */}
              {showColumnFilters && filterableColumns.length > 0 && (
                <tr className="bg-gray-50/80">
                  {expandableRowRender && <th className="w-8"></th>}
                  {columns.map((col) => (
                    <th key={`filter-${col.key}`} className="px-3 py-2">
                      {col.sortable && col.key !== 'actions' ? (
                        <div className="relative">
                          <input
                            type="text"
                            value={columnFilters[col.key] || ''}
                            onChange={(e) => handleColumnFilterChange(col.key, e.target.value)}
                            placeholder={`Filtrer...`}
                            className="w-full pl-7 pr-6 py-1.5 text-xs border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:border-transparent placeholder-gray-400 font-normal"
                            style={{ '--tw-ring-color': '#49655a33' }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          {columnFilters[col.key] && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleColumnFilterChange(col.key, ''); }}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span></span>
                      )}
                    </th>
                  ))}
                </tr>
              )}
            </thead>
            <tbody>
              {paginatedData.map((row, rowIndex) => {
                const rKey = rowKey ? getNestedValue(row, rowKey) : (row.id || rowIndex);
                const isExpanded = expandedRows.has(rKey);
                return (
                  <React.Fragment key={rKey}>
                    <tr
                      className={`border-b border-gray-50 hover:bg-gray-50 transition ${onRowClick || expandableRowRender ? 'cursor-pointer' : ''} ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                      onClick={() => {
                        if (expandableRowRender) {
                          setExpandedRows(prev => {
                            const next = new Set(prev);
                            if (next.has(rKey)) next.delete(rKey); else next.add(rKey);
                            return next;
                          });
                        } else if (onRowClick) {
                          onRowClick(row);
                        }
                      }}
                    >
                      {expandableRowRender && (
                        <td className="pl-3 pr-0 py-3 w-8 text-center">
                          <span className={`inline-block transition-transform duration-200 text-gray-400 ${isExpanded ? 'rotate-90' : ''}`}>
                            &#9654;
                          </span>
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 text-sm ${
                            col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                          }`}
                        >
                          {col.render ? col.render(row) : getNestedValue(row, col.key)}
                        </td>
                      ))}
                    </tr>
                    {expandableRowRender && isExpanded && (
                      <tr className="bg-blue-50/30">
                        <td colSpan={columns.length + 1} className="px-4 py-0">
                          {expandableRowRender(row)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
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
            {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, sortedData.length)} sur <span className="font-medium">{sortedData.length}</span>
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
  );
}

function getNestedValue(obj, path) {
  if (!path) return obj;
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}
