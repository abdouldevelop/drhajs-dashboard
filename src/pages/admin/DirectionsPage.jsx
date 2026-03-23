/**
 * Page de gestion des directions (Admin)
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { adminApi } from '../../services/api';

export default function DirectionsPage() {
  const [directions, setDirections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingDirection, setEditingDirection] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    nom: '',
    site_code: ''
  });

  useEffect(() => {
    loadDirections();
  }, []);

  const loadDirections = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getDirections();
      setDirections(res.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDirection) {
        await adminApi.updateDirection(editingDirection.id, formData);
      } else {
        await adminApi.createDirection(formData);
      }
      setShowModal(false);
      setEditingDirection(null);
      setFormData({ code: '', nom: '', site_code: '' });
      loadDirections();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (direction) => {
    setEditingDirection(direction);
    setFormData({
      code: direction.code,
      nom: direction.nom,
      site_code: direction.site_code || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette direction ?')) return;
    try {
      await adminApi.deleteDirection(id);
      loadDirections();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-1 bg-gray-100 rounded font-mono text-sm">
          {row.code}
        </span>
      )
    },
    {
      key: 'nom',
      header: 'Nom',
      sortable: true,
      render: (row) => <span className="font-medium">{row.nom}</span>
    },
    {
      key: 'site_code',
      header: 'Site',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.site_code || '-'}</span>
    },
    {
      key: 'nb_utilisateurs',
      header: 'Utilisateurs',
      align: 'center',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {row.nb_utilisateurs || 0}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
            className="text-blue-600 hover:underline text-sm"
          >
            Modifier
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
            className="text-red-600 hover:underline text-sm"
          >
            Supprimer
          </button>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des directions
          </h1>
          <button
            onClick={() => {
              setEditingDirection(null);
              setFormData({ code: '', nom: '', site_code: '' });
              setShowModal(true);
            }}
            className="px-4 py-2 text-white rounded-lg font-medium"
            style={{ backgroundColor: '#f39323' }}
          >
            + Nouvelle direction
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={directions}
          columns={columns}
          searchableFields={['code', 'nom', 'site_code']}
          loading={loading}
          emptyMessage="Aucune direction"
          pageSize={10}
        />

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                {editingDirection ? 'Modifier la direction' : 'Nouvelle direction'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 font-mono"
                    placeholder="DRHAJS"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    placeholder="Direction des Ressources Humaines et des Affaires Juridiques et Sociales"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code Site</label>
                  <input
                    type="text"
                    value={formData.site_code}
                    onChange={(e) => setFormData({ ...formData, site_code: e.target.value.toUpperCase() })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 font-mono"
                    placeholder="DIC"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg font-medium"
                    style={{ backgroundColor: '#f39323' }}
                  >
                    {editingDirection ? 'Enregistrer' : 'Créer'}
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
