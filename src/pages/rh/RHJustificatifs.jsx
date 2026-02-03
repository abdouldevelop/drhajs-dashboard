/**
 * Page RH - Gestion des justificatifs
 */

import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { rhApi } from '../../services/api';
import { JUSTIFICATIF_STATUS_LABELS } from '../../utils/constants';

export default function RHJustificatifs() {
  const [justificatifs, setJustificatifs] = useState([]);
  const [counts, setCounts] = useState({ en_attente: 0, valide: 0, rejete: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('en_attente');

  useEffect(() => {
    loadJustificatifs();
  }, [filter]);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadJustificatifs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await rhApi.getJustificatifs({ statut: filter }).catch(() => null);
      setJustificatifs(extractData(res));
      if (res?.counts) setCounts(res.counts);
    } catch (err) {
      console.error(err);
      setJustificatifs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleValider = async (id) => {
    if (!confirm('Valider ce justificatif ?')) return;
    try {
      await rhApi.validerJustificatif(id);
      loadJustificatifs();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadge = (statut) => {
    const colors = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'valide': 'bg-green-100 text-green-800'
    };
    return colors[statut] || 'bg-gray-100 text-gray-800';
  };

  const columns = useMemo(() => {
    const baseColumns = [
      {
        key: 'agent_nom',
        header: 'Agent',
        sortable: true,
        render: (row) => (
          <div>
            <div className="font-medium">{row.agent_nom}</div>
            <div className="text-xs text-gray-500">{row.matricule_agent}</div>
          </div>
        )
      },
      {
        key: 'type',
        header: 'Type',
        sortable: true,
        render: (row) => <span>{row.type}</span>
      },
      {
        key: 'date_debut',
        header: 'Période',
        sortable: true,
        render: (row) => (
          <span className="text-sm">{row.date_debut} → {row.date_fin}</span>
        )
      },
      {
        key: 'motif_libelle',
        header: 'Motif',
        sortable: true,
        render: (row) => <span>{row.motif_libelle}</span>
      },
      {
        key: 'soumis_par_nom',
        header: 'Soumis par',
        sortable: true,
        render: (row) => <span className="text-sm text-gray-500">{row.soumis_par_nom}</span>
      },
      {
        key: 'statut',
        header: 'Statut',
        align: 'center',
        sortable: true,
        render: (row) => (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(row.statut)}`}>
            {JUSTIFICATIF_STATUS_LABELS[row.statut]}
          </span>
        )
      }
    ];

    if (filter === 'en_attente') {
      baseColumns.push({
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <div className="flex justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); handleValider(row.id); }}
              className="text-green-600 hover:underline text-sm"
            >
              Valider
            </button>
          </div>
        )
      });
    }

    return baseColumns;
  }, [filter]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des justificatifs
          </h1>
        </div>

        {/* Filtres par statut */}
        <div className="flex gap-2">
          {['en_attente', 'valide'].map((statut) => (
            <button
              key={statut}
              onClick={() => setFilter(statut)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === statut
                  ? 'text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={{ backgroundColor: filter === statut ? '#f39323' : undefined }}
            >
              {JUSTIFICATIF_STATUS_LABELS[statut]} ({counts[statut] || 0})
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={justificatifs}
          columns={columns}
          searchableFields={['agent_nom', 'matricule_agent', 'type', 'motif_libelle', 'soumis_par_nom']}
          loading={loading}
          emptyMessage="Aucun justificatif"
          pageSize={15}
        />
      </div>
    </Layout>
  );
}
