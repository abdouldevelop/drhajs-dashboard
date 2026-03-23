/**
 * Page de gestion des motifs de justification (Admin)
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { adminApi } from '../../services/api';

export default function MotifsPage() {
  const [motifs, setMotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingMotif, setEditingMotif] = useState(null);
  const [formData, setFormData] = useState({
    libelle: '',
    actif: true
  });

  useEffect(() => {
    loadMotifs();
  }, []);

  const loadMotifs = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getMotifs();
      setMotifs(res.data || []);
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
      if (editingMotif) {
        await adminApi.updateMotif(editingMotif.id, formData);
      } else {
        await adminApi.createMotif(formData);
      }
      setShowModal(false);
      setEditingMotif(null);
      setFormData({ libelle: '', actif: true });
      loadMotifs();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (motif) => {
    setEditingMotif(motif);
    setFormData({
      libelle: motif.libelle,
      actif: motif.actif
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce motif ?')) return;
    try {
      await adminApi.deleteMotif(id);
      loadMotifs();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleActif = async (motif, e) => {
    e.stopPropagation();
    try {
      await adminApi.updateMotif(motif.id, { ...motif, actif: !motif.actif });
      loadMotifs();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    {
      key: 'libelle',
      header: 'Libellé',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className={`w-2 h-2 rounded-full ${row.actif ? 'bg-green-500' : 'bg-gray-300'}`}></span>
          <span className={`font-medium ${!row.actif && 'text-gray-400'}`}>
            {row.libelle}
          </span>
        </div>
      )
    },
    {
      key: 'actif',
      header: 'Statut',
      align: 'center',
      sortable: true,
      render: (row) => (
        <button
          onClick={(e) => handleToggleActif(row, e)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            row.actif
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {row.actif ? 'Actif' : 'Inactif'}
        </button>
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
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Motifs de justification
            </h1>
            <p className="text-gray-500 mt-1">
              Gérez les motifs disponibles pour les justificatifs d'absence
            </p>
          </div>
          <button
            onClick={() => {
              setEditingMotif(null);
              setFormData({ libelle: '', actif: true });
              setShowModal(true);
            }}
            className="px-4 py-2 text-white rounded-lg font-medium"
            style={{ backgroundColor: '#f39323' }}
          >
            + Nouveau motif
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={motifs}
          columns={columns}
          searchableFields={['libelle']}
          loading={loading}
          emptyMessage="Aucun motif créé"
          pageSize={10}
        />

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                {editingMotif ? 'Modifier le motif' : 'Nouveau motif'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Libellé</label>
                  <input
                    type="text"
                    value={formData.libelle}
                    onChange={(e) => setFormData({ ...formData, libelle: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    placeholder="Ex: Maladie, Congé annuel..."
                    required
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="actif"
                    checked={formData.actif}
                    onChange={(e) => setFormData({ ...formData, actif: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="actif" className="text-sm text-gray-700">Actif</label>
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
                    {editingMotif ? 'Enregistrer' : 'Créer'}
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
