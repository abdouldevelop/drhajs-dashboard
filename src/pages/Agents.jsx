import { useState, useEffect } from 'react';
import AgentTable from '../components/AgentTable';
import { getAgents } from '../services/api';

export default function Agents({ onAgentClick }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSite, setFilterSite] = useState('');

  useEffect(() => {
    loadAgents();
  }, [selectedDate]);

  async function loadAgents() {
    try {
      setLoading(true);
      const response = await getAgents(new Date(selectedDate));
      if (response.success) {
        setAgents(response.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des agents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Filtrer les agents
  const filteredAgents = agents.filter(agent => {
    const matchSearch = searchTerm === '' ||
      agent.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.matricule?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSite = filterSite === '' || agent.site_code === filterSite;
    return matchSearch && matchSite;
  });

  // Obtenir la liste des sites uniques
  const sites = [...new Set(agents.map(a => a.site_code).filter(Boolean))];

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher</label>
            <input
              type="text"
              placeholder="Nom ou matricule..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Site</label>
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tous les sites</option>
              {sites.map(site => (
                <option key={site} value={site}>{site}</option>
              ))}
            </select>
          </div>
          <button onClick={loadAgents} className="btn-primary">
            Actualiser
          </button>
        </div>
      </div>

      {/* Résumé */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{filteredAgents.length} agent(s) trouvé(s)</span>
      </div>

      {/* Tableau */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
            <button onClick={loadAgents} className="mt-4 btn-primary">
              Réessayer
            </button>
          </div>
        ) : (
          <AgentTable agents={filteredAgents} onAgentClick={onAgentClick} />
        )}
      </div>
    </div>
  );
}
