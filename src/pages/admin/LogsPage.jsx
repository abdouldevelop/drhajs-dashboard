import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { logsApi } from '../../services/api';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    action: '',
    categorie: '',
    date_debut: '',
    date_fin: '',
    limit: 50,
    offset: 0
  });
  const [filterOptions, setFilterOptions] = useState({
    actions: [],
    categories: []
  });
  const [selectedLog, setSelectedLog] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadFilterOptions();
    loadStats();
  }, []);

  useEffect(() => {
    loadLogs();
  }, [filters]);

  const loadFilterOptions = async () => {
    try {
      const [actionsRes, categoriesRes] = await Promise.all([
        logsApi.getActions().catch(() => ({ data: [] })),
        logsApi.getCategories().catch(() => ({ data: [] }))
      ]);
      setFilterOptions({
        actions: actionsRes.data || [],
        categories: categoriesRes.data || []
      });
    } catch (err) {
      console.error('Erreur chargement options:', err);
    }
  };

  const loadStats = async () => {
    try {
      const response = await logsApi.getStats();
      setStats(response.data || response);
    } catch (err) {
      console.error('Erreur chargement stats:', err);
    }
  };

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (filters.action) params.action = filters.action;
      if (filters.categorie) params.categorie = filters.categorie;
      if (filters.date_debut) params.date_debut = filters.date_debut;
      if (filters.date_fin) params.date_fin = filters.date_fin;
      params.limit = filters.limit;
      params.offset = filters.offset;

      const response = await logsApi.getLogs(params);
      // L'API peut retourner { data: [...] } ou directement [...]
      const logsData = Array.isArray(response) ? response : (response?.data || []);
      setLogs(logsData);
    } catch (err) {
      setError('Erreur lors du chargement des logs');
      console.error(err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (log) => {
    try {
      const response = await logsApi.getLog(log.id);
      setSelectedLog(response.data || log);
    } catch (err) {
      setSelectedLog(log);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActionColor = (action) => {
    const colors = {
      'creation': 'bg-green-100 text-green-700',
      'modification': 'bg-blue-100 text-blue-700',
      'suppression': 'bg-red-100 text-red-700',
      'connexion': 'bg-purple-100 text-purple-700',
      'deconnexion': 'bg-gray-100 text-gray-700',
      'validation': 'bg-teal-100 text-teal-700',
      'import': 'bg-orange-100 text-orange-700',
      'export': 'bg-yellow-100 text-yellow-700'
    };
    return colors[action?.toLowerCase()] || 'bg-gray-100 text-gray-700';
  };

  const columns = [
    {
      key: 'created_at',
      header: 'Date/Heure',
      sortable: true,
      render: (row) => formatDate(row.created_at)
    },
    {
      key: 'utilisateur',
      header: 'Utilisateur',
      render: (row) => row.utilisateur_nom || row.user?.nom || row.utilisateur || '-'
    },
    {
      key: 'action',
      header: 'Action',
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(row.action)}`}>
          {row.action || '-'}
        </span>
      )
    },
    {
      key: 'table_name',
      header: 'Table',
      render: (row) => row.table_name || '-'
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => (
        <span className="truncate max-w-xs block" title={row.description}>
          {row.description || '-'}
        </span>
      )
    },
    {
      key: 'ip_address',
      header: 'IP',
      render: (row) => row.ip_address || '-'
    },
    {
      key: 'actions',
      header: 'Détails',
      render: (log) => (
        <button
          onClick={(e) => { e.stopPropagation(); handleViewDetails(log); }}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          Voir
        </button>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
          Logs d'audit
        </h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        {/* Stats rapides */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <div className="text-sm text-gray-500">Total logs</div>
              <div className="text-2xl font-bold" style={{ color: '#49655a' }}>
                {stats.total || 0}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <div className="text-sm text-gray-500">Aujourd'hui</div>
              <div className="text-2xl font-bold text-blue-600">
                {stats.today || 0}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <div className="text-sm text-gray-500">Cette semaine</div>
              <div className="text-2xl font-bold text-green-600">
                {stats.this_week || 0}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <div className="text-sm text-gray-500">Ce mois</div>
              <div className="text-2xl font-bold text-orange-600">
                {stats.this_month || 0}
              </div>
            </div>
          </div>
        )}

        {/* Filtres */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                value={filters.action}
                onChange={(e) => setFilters({ ...filters, action: e.target.value, offset: 0 })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Toutes</option>
                {filterOptions.actions.map((action) => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
              <select
                value={filters.categorie}
                onChange={(e) => setFilters({ ...filters, categorie: e.target.value, offset: 0 })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Toutes</option>
                {filterOptions.categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
              <input
                type="date"
                value={filters.date_debut}
                onChange={(e) => setFilters({ ...filters, date_debut: e.target.value, offset: 0 })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
              <input
                type="date"
                value={filters.date_fin}
                onChange={(e) => setFilters({ ...filters, date_fin: e.target.value, offset: 0 })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <button
              onClick={() => setFilters({
                action: '',
                categorie: '',
                date_debut: '',
                date_fin: '',
                limit: 50,
                offset: 0
              })}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Réinitialiser
            </button>
          </div>
        </div>

        {/* Table des logs */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Chargement...</div>
          </div>
        ) : (
          <DataTable
            data={logs}
            columns={columns}
          />
        )}

        {/* Modal détails */}
        {selectedLog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold" style={{ color: '#49655a' }}>
                  Détails du log
                </h2>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500">Date/Heure</label>
                    <div className="font-medium">{formatDate(selectedLog.created_at)}</div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Utilisateur</label>
                    <div className="font-medium">
                      {selectedLog.utilisateur_nom || selectedLog.user?.nom || '-'}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Action</label>
                    <div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(selectedLog.action)}`}>
                        {selectedLog.action}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Table</label>
                    <div className="font-medium">{selectedLog.table_name || '-'}</div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Adresse IP</label>
                    <div className="font-medium">{selectedLog.ip_address || '-'}</div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">ID Enregistrement</label>
                    <div className="font-medium">{selectedLog.record_id || '-'}</div>
                  </div>
                </div>

                {selectedLog.description && (
                  <div>
                    <label className="text-sm text-gray-500">Description</label>
                    <div className="font-medium">{selectedLog.description}</div>
                  </div>
                )}

                {(selectedLog.old_values || selectedLog.avant) && (
                  <div>
                    <label className="text-sm text-gray-500">Données avant</label>
                    <pre className="bg-gray-50 p-3 rounded-lg text-sm overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.old_values || selectedLog.avant, null, 2)}
                    </pre>
                  </div>
                )}

                {(selectedLog.new_values || selectedLog.apres) && (
                  <div>
                    <label className="text-sm text-gray-500">Données après</label>
                    <pre className="bg-gray-50 p-3 rounded-lg text-sm overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.new_values || selectedLog.apres, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-4 py-2 text-white rounded-lg"
                  style={{ backgroundColor: '#f39323' }}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
