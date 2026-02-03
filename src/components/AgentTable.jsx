export default function AgentTable({ agents, onAgentClick, showStatus = true }) {
  const getStatusBadge = (statut, retard) => {
    if (retard === 'OUI') {
      return <span className="badge badge-warning">Retard</span>;
    }
    switch (statut) {
      case 'TERMINE':
        return <span className="badge badge-success">Terminé</span>;
      case 'EN_COURS':
        return <span className="badge badge-info">En cours</span>;
      case 'EN_PAUSE':
        return <span className="badge badge-warning">En pause</span>;
      case 'ABSENT':
        return <span className="badge badge-danger">Absent</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-800">{statut}</span>;
    }
  };

  if (!agents || agents.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Aucun agent trouvé
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead style={{ backgroundColor: '#e8f0ed' }}>
          <tr>
            <th className="table-header">Agent</th>
            <th className="table-header">Matricule</th>
            <th className="table-header">Site</th>
            <th className="table-header">Arrivée</th>
            <th className="table-header">Pause</th>
            <th className="table-header">Retour</th>
            <th className="table-header">Départ</th>
            <th className="table-header">Total heures</th>
            {showStatus && <th className="table-header">Statut</th>}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {agents.map((agent, index) => (
            <tr
              key={agent.id || agent.id_employee || index}
              onClick={() => onAgentClick && onAgentClick(agent)}
              className={onAgentClick ? 'cursor-pointer hover:bg-orange-50' : ''}
            >
              <td className="table-cell">
                <div className="flex items-center">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm mr-3 text-white"
                    style={{ backgroundColor: '#49655a' }}
                  >
                    {agent.nom_complet?.charAt(0) || '?'}
                  </div>
                  <span className="font-medium text-gray-900">{agent.nom_complet}</span>
                </div>
              </td>
              <td className="table-cell text-gray-500">{agent.matricule}</td>
              <td className="table-cell text-gray-500">{agent.site}</td>
              <td className="table-cell text-gray-900">{agent.arrivee || '-'}</td>
              <td className="table-cell text-gray-500">{agent.pause || '-'}</td>
              <td className="table-cell text-gray-500">{agent.retour || '-'}</td>
              <td className="table-cell text-gray-900">{agent.depart || '-'}</td>
              <td className="table-cell">
                <span className="font-medium" style={{ color: '#f39323' }}>
                  {agent.total_heures ? `${agent.total_heures}h` : '-'}
                </span>
              </td>
              {showStatus && (
                <td className="table-cell">
                  {getStatusBadge(agent.statut_journee || agent.statut, agent.retard)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
