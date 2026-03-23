/**
 * Page Directeur - Gestion des jours exceptionnels
 * Liste des jours exceptionnels (direction + globaux)
 * CRUD pour les jours de la direction uniquement
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { directeurApi } from '../../services/api';

export default function DirecteurJoursExceptionnels() {
  const [jours, setJours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ date: '', motif: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadJours();
  }, []);

  const loadJours = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await directeurApi.getJoursExceptionnels();
      const data = res?.data || res || [];
      setJours(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.date || !formData.motif) return;
    try {
      setSubmitting(true);
      await directeurApi.createJourExceptionnel(formData);
      setFormData({ date: '', motif: '' });
      setShowForm(false);
      await loadJours();
    } catch (err) {
      setError(err.message || 'Erreur lors de la creation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce jour exceptionnel ?')) return;
    try {
      await directeurApi.deleteJourExceptionnel(id);
      await loadJours();
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              Jours exceptionnels
            </h1>
            <p className="text-gray-500 mt-1">
              Jours de travail hors planning normal (weekends, jours feries travailles)
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
            style={{ backgroundColor: '#f39323' }}
          >
            {showForm ? 'Annuler' : '+ Ajouter un jour'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
            <button onClick={() => setError(null)} className="ml-3 font-bold">x</button>
          </div>
        )}

        {/* Formulaire d'ajout */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>
              Nouveau jour exceptionnel
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Motif / Description</label>
                <input
                  type="text"
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                  placeholder="Ex: Inventaire national, Journee portes ouvertes..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
                  required
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 text-white rounded-lg text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
                style={{ backgroundColor: '#49655a' }}
              >
                {submitting ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}

        {/* Liste */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
              <p className="mt-3 text-gray-500">Chargement...</p>
            </div>
          ) : jours.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Aucun jour exceptionnel</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#49655a' }}>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Motif</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Portee</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jours.map((jour, i) => {
                  const isGlobal = jour.concerne_tous === 1 || jour.concerne_tous === true;
                  const isOwn = !isGlobal;
                  return (
                    <tr key={jour.id || i} className={`border-b border-gray-50 hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="px-4 py-3 font-medium text-gray-900">{formatDate(jour.date)}</td>
                      <td className="px-4 py-3 text-gray-600">{jour.motif || '-'}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          isGlobal ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {isGlobal ? 'Toutes directions' : 'Ma direction'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {isOwn ? (
                          <button
                            onClick={() => handleDelete(jour.id)}
                            className="text-red-500 hover:text-red-700 text-sm font-medium"
                          >
                            Supprimer
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Lecture seule</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
