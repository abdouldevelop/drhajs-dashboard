export default function ActivityFeed({ activities }) {
  // Log pour debug - à retirer en production
  console.log('ActivityFeed - données reçues:', activities);

  const getTypeIcon = (type) => {
    if (!type) return { icon: '⚪', label: 'Pointage', color: 'text-gray-600' };

    const typeLower = type.toLowerCase();
    if (typeLower.includes('arrivee') || typeLower.includes('entree') || typeLower === 'pointage_1' || typeLower === '1') {
      return { icon: '🟢', label: 'Arrivée', color: 'text-green-600' };
    }
    if (typeLower.includes('pause') || typeLower === 'pointage_2' || typeLower === '2') {
      return { icon: '🟡', label: 'Pause', color: 'text-yellow-600' };
    }
    if (typeLower.includes('retour') || typeLower === 'pointage_3' || typeLower === '3') {
      return { icon: '🔵', label: 'Retour', color: 'text-blue-600' };
    }
    if (typeLower.includes('depart') || typeLower.includes('sortie') || typeLower === 'pointage_4' || typeLower === '4') {
      return { icon: '🔴', label: 'Départ', color: 'text-red-600' };
    }
    return { icon: '⚪', label: type, color: 'text-gray-600' };
  };

  // Extraire l'heure depuis différents formats possibles
  const formatTime = (activity) => {
    // Essayer différents champs possibles pour l'heure
    const time = activity.time
      || activity.heure
      || activity.heure_pointage
      || activity.dernier_pointage
      || activity.last_pointage
      || activity.pointage_time
      || activity.pointage_1
      || activity.pointage_2
      || activity.pointage_3
      || activity.pointage_4
      || activity.arrivee
      || activity.depart
      || activity.created_at
      || activity.updated_at
      || activity.timestamp;

    if (!time) {
      // Chercher dans un objet imbriqué
      if (activity.pointage && activity.pointage.heure) return activity.pointage.heure;
      if (activity.derniere_activite && activity.derniere_activite.heure) return activity.derniere_activite.heure;
      return '-';
    }

    // Si c'est une date ISO complète (2026-01-23T08:30:00)
    if (typeof time === 'string' && time.includes('T')) {
      return new Date(time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }

    // Si c'est un timestamp numérique
    if (typeof time === 'number') {
      return new Date(time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }

    // Si c'est déjà un format heure (08:30:00 ou 08:30)
    if (typeof time === 'string' && time.match(/^\d{1,2}:\d{2}(:\d{2})?$/)) {
      // Extraire juste HH:MM
      const parts = time.split(':');
      return `${parts[0].padStart(2, '0')}:${parts[1]}`;
    }

    // Si c'est une date format YYYY-MM-DD HH:MM:SS
    if (typeof time === 'string' && time.match(/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}/)) {
      const timePart = time.split(' ')[1];
      const parts = timePart.split(':');
      return `${parts[0]}:${parts[1]}`;
    }

    return time;
  };

  // Extraire le nom de l'agent depuis différents formats possibles
  const getAgentName = (activity) => {
    // Champs directs
    if (activity.nom_complet) return activity.nom_complet;
    if (activity.agent_nom) return activity.agent_nom;
    if (activity.name) return activity.name;

    // Combinaison nom + prénom
    if (activity.nom && activity.prenom) {
      return `${activity.nom} ${activity.prenom}`;
    }
    if (activity.nom) return activity.nom;
    if (activity.prenom) return activity.prenom;

    // Agent imbriqué
    if (activity.agent) {
      if (activity.agent.nom_complet) return activity.agent.nom_complet;
      if (activity.agent.nom && activity.agent.prenom) {
        return `${activity.agent.nom} ${activity.agent.prenom}`;
      }
      if (activity.agent.nom) return activity.agent.nom;
    }

    // Matricule comme fallback
    if (activity.matricule) return `Agent ${activity.matricule}`;

    return '-';
  };

  // Extraire la localisation
  const getLocation = (activity) => {
    if (activity.site_nom) return activity.site_nom;
    if (activity.site) return activity.site;
    if (activity.direction_nom) return activity.direction_nom;
    if (activity.direction) return activity.direction;
    if (activity.lieu) return activity.lieu;
    if (activity.site_code) return activity.site_code;
    if (activity.direction_code) return activity.direction_code;
    return '-';
  };

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Aucune activité récente
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity, index) => {
        const typeInfo = getTypeIcon(activity.type_pointage || activity.type || activity.action || activity.dernier_type);
        const agentName = getAgentName(activity);
        const location = getLocation(activity);

        return (
          <div
            key={activity.id || activity.matricule || index}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
          >
            <span className="text-xl">{typeInfo.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{agentName}</p>
              <p className="text-sm text-gray-500">{location}</p>
            </div>
            <div className="text-right">
              <p className={`font-medium ${typeInfo.color}`}>{typeInfo.label}</p>
              <p className="text-sm text-gray-400">{formatTime(activity)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
