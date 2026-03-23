import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { adminApi } from '../../services/api';

export default function SitesPage() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [formData, setFormData] = useState({ code: '', libelle: '', adresse: '' });

  useEffect(() => {
    loadSites();
  }, []);

  const loadSites = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getSites();
      // L'API peut retourner { data: [...] } ou directement [...]
      const sitesData = Array.isArray(response) ? response : (response?.data || []);
      setSites(sitesData);
    } catch (err) {
      setError('Erreur lors du chargement des sites');
      console.error(err);
      setSites([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSite) {
        await adminApi.updateSite(editingSite.id, formData);
      } else {
        await adminApi.createSite(formData);
      }
      setShowModal(false);
      setEditingSite(null);
      setFormData({ code: '', libelle: '', adresse: '' });
      loadSites();
    } catch (err) {
      alert(err.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (site) => {
    setEditingSite(site);
    setFormData({ code: site.code || '', libelle: site.libelle || '', adresse: site.adresse || '' });
    setShowModal(true);
  };

  const handleDelete = async (site) => {
    if (window.confirm(`Supprimer le site "${site.libelle}" ?`)) {
      try {
        await adminApi.deleteSite(site.id);
        loadSites();
      } catch (err) {
        alert(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  const columns = [
    { key: 'code', header: 'Code', sortable: true },
    { key: 'libelle', header: 'Libellé', sortable: true },
    { key: 'adresse', header: 'Adresse' },
    {
      key: 'tablettes_count',
      header: 'Tablettes',
      render: (row) => row.tablettes_count || 0
    },
    {
      key: 'agents_count',
      header: 'Agents',
      render: (row) => row.agents_count || 0
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (site) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(site); }}
            className="text-blue-600 hover:text-blue-800"
          >
            Modifier
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDelete(site); }}
            className="text-red-600 hover:text-red-800"
          >
            Supprimer
          </button>
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des Sites
          </h1>
          <button
            onClick={() => {
              setEditingSite(null);
              setFormData({ code: '', libelle: '', adresse: '' });
              setShowModal(true);
            }}
            className="px-4 py-2 text-white rounded-lg"
            style={{ backgroundColor: '#f39323' }}
          >
            + Ajouter un site
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        <DataTable
          data={sites}
          columns={columns}
          searchableFields={['code', 'libelle', 'adresse']}
        />

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                {editingSite ? 'Modifier le site' : 'Nouveau site'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Code
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Libellé
                  </label>
                  <input
                    type="text"
                    value={formData.libelle}
                    onChange={(e) => setFormData({ ...formData, libelle: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adresse
                  </label>
                  <input
                    type="text"
                    value={formData.adresse}
                    onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg"
                    style={{ backgroundColor: '#f39323' }}
                  >
                    {editingSite ? 'Enregistrer' : 'Créer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
