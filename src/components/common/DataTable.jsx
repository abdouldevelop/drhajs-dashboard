/**
 * Composant DataTable réutilisable
 * Avec recherche par colonne (style phpMyAdmin), pagination, tri et sélecteur de lignes par page
 */

import { useState, useMemo } from 'react';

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
  extraFilters = null
}) {
  const [search, setSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Filtrer les données selon la recherche globale + filtres par colonne
  const filteredData = useMemo(() => {
    let result = data;

    // Recherche globale
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      result = result.filter(item =>
        searchableFields.some(field => {
          const value = getNestedValue(item, field);
          return value?.toString().toLowerCase().includes(searchLower);
        })
      );
    }

    // Filtres par colonne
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

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  // Paginer les données
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize]);

  // Calculer le nombre total de pages
  const totalPages = Math.ceil(sortedData.length / pageSize);

  // Réinitialiser la page quand la recherche change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  // Gérer le filtre par colonne
  const handleColumnFilterChange = (key, value) => {
    setColumnFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  // Gérer le changement de taille de page
  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Gérer le tri
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Vérifier si des filtres colonne sont actifs
  const hasActiveColumnFilters = Object.values(columnFilters).some(v => v.trim());

  // Générer les numéros de pages à afficher
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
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
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // Colonnes filtrables = celles qui ont sortable: true (sauf 'actions')
  const filterableColumns = columns.filter(col => col.sortable && col.key !== 'actions');

  return (
    <div className="space-y-4">
      {/* Barre de recherche, filtres externes et sélecteur de lignes */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-wrap">
          {searchableFields.length > 0 && (
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Rechercher..."
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                🔍
              </span>
            </div>
          )}

          {/* Filtres externes (dropdowns Direction, Site, etc.) */}
          {extraFilters}

          {/* Sélecteur de nombre de lignes */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Afficher</label>
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
            >
              {PAGE_SIZE_OPTIONS.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <span className="text-sm text-gray-500">lignes</span>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          {sortedData.length} résultat(s)
          {hasActiveColumnFilters && (
            <button
              onClick={() => { setColumnFilters({}); setCurrentPage(1); }}
              className="ml-2 text-orange-500 hover:text-orange-700 underline text-xs"
            >
              Effacer filtres
            </button>
          )}
        </div>
      </div>

      {/* Tableau */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2 text-gray-500">Chargement...</p>
          </div>
        ) : paginatedData.length === 0 ? (
          <div className="p-8 text-center text-gray-500">{emptyMessage}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                {/* Ligne des titres de colonnes */}
                <tr className="bg-gray-50 border-b border-gray-200">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold text-gray-600 whitespace-nowrap ${
                        col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'
                      } ${col.sortable ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}`}
                      onClick={() => col.sortable && handleSort(col.key)}
                    >
                      <div className={`flex items-center gap-1 ${col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : ''}`}>
                        {col.header}
                        {col.sortable && sortConfig.key === col.key && (
                          <span className="text-orange-500">
                            {sortConfig.direction === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
                {/* Ligne des filtres par colonne */}
                {showColumnFilters && filterableColumns.length > 0 && (
                  <tr className="bg-gray-50/50">
                    {columns.map((col) => (
                      <th key={`filter-${col.key}`} className="px-3 py-2">
                        {col.sortable && col.key !== 'actions' ? (
                          <div className="relative">
                            <input
                              type="text"
                              value={columnFilters[col.key] || ''}
                              onChange={(e) => handleColumnFilterChange(col.key, e.target.value)}
                              placeholder={`🔍 ${col.header}`}
                              className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-orange-300 focus:border-orange-400 placeholder-gray-400 font-normal"
                              onClick={(e) => e.stopPropagation()}
                            />
                            {columnFilters[col.key] && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleColumnFilterChange(col.key, ''); }}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                              >
                                ✕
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
              <tbody className="divide-y divide-gray-100">
                {paginatedData.map((row, rowIndex) => (
                  <tr
                    key={row.id || rowIndex}
                    className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                    onClick={() => onRowClick && onRowClick(row)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3 sm:px-4 py-2 sm:py-3 text-sm ${
                          col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                        }`}
                      >
                        {col.render ? col.render(row) : getNestedValue(row, col.key)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-gray-500">
            {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, sortedData.length)} sur {sortedData.length}
          </div>
          <div className="flex items-center gap-1 flex-wrap justify-center">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              ««
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              «
            </button>

            {getPageNumbers().map((page, index) => (
              page === '...' ? (
                <span key={`ellipsis-${index}`} className="px-2 py-1 text-gray-400">...</span>
              ) : (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  style={currentPage === page ? { backgroundColor: '#f39323' } : {}}
                >
                  {page}
                </button>
              )
            ))}

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              »
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              »»
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Fonction utilitaire pour accéder aux valeurs imbriquées
function getNestedValue(obj, path) {
  if (!path) return obj;
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}
