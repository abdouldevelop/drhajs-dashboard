/**
 * Service API avec authentification JWT
 * API Pointage DRHAJS v3.1.0
 */

import { storage } from './storage';
import { authService } from './auth';
import { API_BASE_URL } from '../utils/constants';

/**
 * Récupérer les headers avec le token JWT
 * @param {boolean} isFormData - Si true, ne pas ajouter Content-Type (le navigateur le fera)
 */
function getHeaders(isFormData = false) {
  const token = storage.getAccessToken();
  return {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
}

/**
 * Fonction principale pour les appels API
 * Gère automatiquement le refresh token si nécessaire
 */
async function fetchApi(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = getHeaders(isFormData);

  try {
    let response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: { ...headers, ...options.headers }
    });

    // Token expiré - essayer de le rafraîchir
    if (response.status === 401) {
      try {
        await authService.refreshToken();
        // Réessayer avec le nouveau token
        const newHeaders = getHeaders(isFormData);
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers: { ...newHeaders, ...options.headers }
        });
      } catch {
        // Refresh échoué, déconnecter l'utilisateur
        storage.clearAll();
        // Déclencher un événement pour que AuthContext réagisse
        window.dispatchEvent(new Event('auth:logout'));
        throw new Error('Session expirée');
      }
    }

    // Gérer les erreurs HTTP
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur API: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
}

/**
 * Fonction pour les uploads de fichiers (multipart/form-data)
 */
async function uploadFile(endpoint, formData) {
  const token = storage.getAccessToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` })
      // Pas de Content-Type pour FormData, le navigateur le gère
    },
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Erreur upload: ${response.status}`);
  }

  return await response.json();
}

// Formater la date au format YYYY-MM-DD
function formatDate(date) {
  if (typeof date === 'string') return date;
  return date.toISOString().split('T')[0];
}

// Construire les query params pour les périodes
function buildPeriodParams(params) {
  const queryParams = new URLSearchParams();

  if (params.periode) queryParams.append('periode', params.periode);
  if (params.date) queryParams.append('date', params.date);
  if (params.semaine) queryParams.append('semaine', params.semaine);
  if (params.mois) queryParams.append('mois', params.mois);
  if (params.annee) queryParams.append('annee', params.annee);
  if (params.date_debut) queryParams.append('date_debut', params.date_debut);
  if (params.date_fin) queryParams.append('date_fin', params.date_fin);

  return queryParams.toString();
}

// ===================================
// API ADMIN
// ===================================
export const adminApi = {
  // Utilisateurs
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/admin/users${query ? `?${query}` : ''}`);
  },
  getUser: (id) => fetchApi(`/api/admin/users/${id}`),
  createUser: (data) => fetchApi('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateUser: (id, data) => fetchApi(`/api/admin/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteUser: (id) => fetchApi(`/api/admin/users/${id}`, { method: 'DELETE' }),
  resetUserPassword: (id) => fetchApi(`/api/admin/users/${id}/reset-password`, {
    method: 'POST'
  }),
  getRoles: () => fetchApi('/api/admin/roles'),

  // Directions
  getDirections: () => fetchApi('/api/admin/directions'),
  getDirection: (id) => fetchApi(`/api/admin/directions/${id}`),
  createDirection: (data) => fetchApi('/api/admin/directions', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateDirection: (id, data) => fetchApi(`/api/admin/directions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteDirection: (id) => fetchApi(`/api/admin/directions/${id}`, { method: 'DELETE' }),

  // Sous-Directions
  getSousDirections: (directionId = null) => {
    const query = directionId ? `?direction_id=${directionId}` : '';
    return fetchApi(`/api/admin/sous-directions${query}`);
  },
  getSousDirection: (id) => fetchApi(`/api/admin/sous-directions/${id}`),
  createSousDirection: (data) => fetchApi('/api/admin/sous-directions', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateSousDirection: (id, data) => fetchApi(`/api/admin/sous-directions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteSousDirection: (id) => fetchApi(`/api/admin/sous-directions/${id}`, { method: 'DELETE' }),

  // Services
  getServices: (sousDirectionId = null) => {
    const query = sousDirectionId ? `?sous_direction_id=${sousDirectionId}` : '';
    return fetchApi(`/api/admin/services${query}`);
  },
  getService: (id) => fetchApi(`/api/admin/services/${id}`),
  createService: (data) => fetchApi('/api/admin/services', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateService: (id, data) => fetchApi(`/api/admin/services/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteService: (id) => fetchApi(`/api/admin/services/${id}`, { method: 'DELETE' }),

  // Sites
  getSites: () => fetchApi('/api/admin/sites'),
  getSite: (id) => fetchApi(`/api/admin/sites/${id}`),
  createSite: (data) => fetchApi('/api/admin/sites', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateSite: (id, data) => fetchApi(`/api/admin/sites/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteSite: (id) => fetchApi(`/api/admin/sites/${id}`, { method: 'DELETE' }),

  // Tablettes
  getTablettes: () => fetchApi('/api/admin/tablettes'),
  getTablette: (id) => fetchApi(`/api/admin/tablettes/${id}`),
  getTablettesAlertes: () => fetchApi('/api/admin/tablettes/alertes'),
  createTablette: (data) => fetchApi('/api/admin/tablettes', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateTablette: (id, data) => fetchApi(`/api/admin/tablettes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteTablette: (id) => fetchApi(`/api/admin/tablettes/${id}`, { method: 'DELETE' }),

  // Recherche d'agents
  searchAgents: (query) => fetchApi(`/api/admin/agents/search?q=${encodeURIComponent(query)}`),

  // Motifs de justification
  getMotifs: () => fetchApi('/api/admin/motifs-justification'),
  getMotif: (id) => fetchApi(`/api/admin/motifs-justification/${id}`),
  createMotif: (data) => fetchApi('/api/admin/motifs-justification', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateMotif: (id, data) => fetchApi(`/api/admin/motifs-justification/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteMotif: (id) => fetchApi(`/api/admin/motifs-justification/${id}`, { method: 'DELETE' })
};

// ===================================
// API IMPORT (Admin only)
// ===================================
export const importApi = {
  importDirections: (formData) => uploadFile('/api/import/directions', formData),
  importSousDirections: (formData) => uploadFile('/api/import/sous-directions', formData),
  importServices: (formData) => uploadFile('/api/import/services', formData),
  importSites: (formData) => uploadFile('/api/import/sites', formData),
  importAgents: (formData) => uploadFile('/api/import/agents', formData),
  importTablettes: (formData) => uploadFile('/api/import/tablettes', formData),
  getTemplate: (type) => {
    const token = storage.getAccessToken();
    return `${API_BASE_URL}/api/import/template/${type}?token=${token}`;
  }
};

// ===================================
// API PARAMETRAGE (Admin only)
// ===================================
export const parametrageApi = {
  // Paramètres système
  getParametres: () => fetchApi('/api/parametrage/parametres'),
  getParametre: (cle) => fetchApi(`/api/parametrage/parametres/${cle}`),
  createParametre: (data) => fetchApi('/api/parametrage/parametres', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateParametre: (cle, data) => fetchApi(`/api/parametrage/parametres/${cle}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteParametre: (cle) => fetchApi(`/api/parametrage/parametres/${cle}`, { method: 'DELETE' }),

  // Jours fériés
  getJoursFeries: (annee = null) => {
    const query = annee ? `?annee=${annee}` : '';
    return fetchApi(`/api/parametrage/jours-feries${query}`);
  },
  createJourFerie: (data) => fetchApi('/api/parametrage/jours-feries', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateJourFerie: (id, data) => fetchApi(`/api/parametrage/jours-feries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteJourFerie: (id) => fetchApi(`/api/parametrage/jours-feries/${id}`, { method: 'DELETE' }),
  copierJoursFeries: (anneeSource, anneeCible) => fetchApi(`/api/parametrage/jours-feries/copier/${anneeSource}/${anneeCible}`, {
    method: 'POST'
  }),

  // Catégories de retard
  getCategoriesRetard: () => fetchApi('/api/parametrage/categories-retard'),
  createCategorieRetard: (data) => fetchApi('/api/parametrage/categories-retard', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateCategorieRetard: (id, data) => fetchApi(`/api/parametrage/categories-retard/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteCategorieRetard: (id) => fetchApi(`/api/parametrage/categories-retard/${id}`, { method: 'DELETE' }),

  // Jours exceptionnels
  getJoursExceptionnels: () => fetchApi('/api/parametrage/jours-exceptionnels'),
  createJourExceptionnel: (data) => fetchApi('/api/parametrage/jours-exceptionnels', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateJourExceptionnel: (id, data) => fetchApi(`/api/parametrage/jours-exceptionnels/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteJourExceptionnel: (id) => fetchApi(`/api/parametrage/jours-exceptionnels/${id}`, { method: 'DELETE' }),

  // Jours ouvrés (calcul)
  getJoursOuvres: (dateDebut, dateFin, directionId = null) => {
    let url = `/api/parametrage/jours-ouvres?date_debut=${dateDebut}&date_fin=${dateFin}`;
    if (directionId) url += `&direction_id=${directionId}`;
    return fetchApi(url);
  }
};

// ===================================
// API PERMISSIONS (Admin only)
// ===================================
export const permissionsApi = {
  // Rôles
  getRoles: () => fetchApi('/api/permissions/roles'),
  getRole: (id) => fetchApi(`/api/permissions/roles/${id}`),
  createRole: (data) => fetchApi('/api/permissions/roles', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateRole: (id, data) => fetchApi(`/api/permissions/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteRole: (id) => fetchApi(`/api/permissions/roles/${id}`, { method: 'DELETE' }),
  setRolePermissions: (roleId, permissionIds) => fetchApi(`/api/permissions/roles/${roleId}/permissions`, {
    method: 'PUT',
    body: JSON.stringify({ permissions: permissionIds })
  }),
  addRolePermission: (roleId, permissionId) => fetchApi(`/api/permissions/roles/${roleId}/permissions/${permissionId}`, {
    method: 'POST'
  }),
  removeRolePermission: (roleId, permissionId) => fetchApi(`/api/permissions/roles/${roleId}/permissions/${permissionId}`, {
    method: 'DELETE'
  }),

  // Permissions
  getPermissions: () => fetchApi('/api/permissions'),
  getPermission: (id) => fetchApi(`/api/permissions/${id}`),
  createPermission: (data) => fetchApi('/api/permissions', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updatePermission: (id, data) => fetchApi(`/api/permissions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deletePermission: (id) => fetchApi(`/api/permissions/${id}`, { method: 'DELETE' }),
  getCategories: () => fetchApi('/api/permissions/categories')
};

// ===================================
// API LOGS (Admin only)
// ===================================
export const logsApi = {
  getLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/logs${query ? `?${query}` : ''}`);
  },
  getLog: (id) => fetchApi(`/api/logs/${id}`),
  getStats: () => fetchApi('/api/logs/stats/resume'),
  getActions: () => fetchApi('/api/logs/filtres/actions'),
  getCategories: () => fetchApi('/api/logs/filtres/categories'),
  getTables: () => fetchApi('/api/logs/filtres/tables'),
  purge: (jours = 90) => fetchApi(`/api/logs/purge?jours=${jours}`, { method: 'DELETE' })
};

// ===================================
// API DG (Directeur Général)
// ===================================
export const dgApi = {
  // Stats globales du jour (periode=jour par défaut)
  getGlobalStats: (periode = 'jour') => {
    return fetchApi(`/api/dg/stats/globales?periode=${periode}`);
  },
  // Stats globales par date
  getGlobalStatsByDate: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/stats/globales?date=${dateStr}`);
  },
  // Stats par direction
  getStatsByDirection: (periode = 'jour') => {
    return fetchApi(`/api/dg/stats/par-direction?periode=${periode}`);
  },
  // Stats par direction par date
  getStatsByDirectionByDate: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/stats/par-direction?date=${dateStr}`);
  },
  // Stats par site
  getStatsBySite: () => {
    return fetchApi('/api/dg/stats/par-site');
  },
  // Stats par site par date
  getStatsBySiteByDate: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/stats/par-site?date=${dateStr}`);
  },
  // Liste des agents présents
  getPresents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/presents/${dateStr}`);
  },
  // Liste des agents absents
  getAbsents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/absents/${dateStr}`);
  },
  // Liste des agents en mission
  getMissions: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/dg/missions/${dateStr}`);
  }
};

// ===================================
// API RH
// ===================================
export const rhApi = {
  // Statistiques globales
  getGlobalStats: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/stats/globales?date=${dateStr}`);
  },
  getStatsByDirection: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/stats/par-direction?date=${dateStr}`);
  },
  getStatsBySite: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/stats/par-site?date=${dateStr}`);
  },
  // Statistiques journalières avec détails
  getStatistiques: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/statistiques/${dateStr}`);
  },

  // Dashboard (legacy)
  getDashboard: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/dashboard?date=${dateStr}`);
  },

  // Présents du jour
  getPresents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/presents?date=${dateStr}`);
  },

  // Agents
  getAgents: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.date) queryParams.append('date', formatDate(params.date));
    if (params.direction_id) queryParams.append('direction_id', params.direction_id);
    if (params.site_code) queryParams.append('site_code', params.site_code);
    const query = queryParams.toString();
    return fetchApi(`/api/rh/agents${query ? `?${query}` : ''}`);
  },
  getAgent: (matricule) => fetchApi(`/api/rh/agent/${matricule}`),
  getAgentStats: (matricule, params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.mois) queryParams.append('mois', params.mois);
    if (params.annee) queryParams.append('annee', params.annee);
    if (params.date_debut) queryParams.append('date_debut', params.date_debut);
    if (params.date_fin) queryParams.append('date_fin', params.date_fin);
    const query = queryParams.toString();
    return fetchApi(`/api/rh/agent/${matricule}/stats${query ? `?${query}` : ''}`);
  },
  getAllAgents: () => fetchApi('/api/rh/agents/complet'),
  getAgentFiche: async (matricule) => {
    const token = storage.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/rh/agent/${matricule}/fiche`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error(`Erreur PDF: ${response.status}`);
    return response.blob();
  },

  // Listes
  getRetards: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/retards?date=${dateStr}`);
  },
  getAbsents: (date = new Date(), directionCode = '') => {
    const dateStr = formatDate(date);
    let url = `/api/rh/absents?date=${dateStr}`;
    if (directionCode) url += `&direction_code=${encodeURIComponent(directionCode)}`;
    return fetchApi(url);
  },
  getMissions: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/missions?date=${dateStr}`);
  },

  // Activité récente / Agents en cours
  getActivite: (limit = 20) => fetchApi(`/api/rh/activite?limit=${limit}`),
  getEnCours: () => fetchApi('/api/rh/en-cours'),

  // Justificatifs
  getJustificatifs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/rh/justificatifs${query ? `?${query}` : ''}`);
  },
  getJustificatif: (id) => fetchApi(`/api/rh/justificatifs/${id}`),
  createJustificatif: (data) => fetchApi('/api/rh/justificatifs', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data)
  }),
  validerJustificatif: (id) => fetchApi(`/api/rh/justificatifs/${id}/valider`, {
    method: 'PUT'
  }),
  rejeterJustificatif: (id, motif) => fetchApi(`/api/rh/justificatifs/${id}/rejeter`, {
    method: 'PUT',
    body: JSON.stringify({ motif })
  }),
  // Bilan de présence par période
  getBilanPresence: (dateDebut, dateFin, matricule = null, directionId = null) => {
    let url = `/api/rh/etat-periode?date_debut=${dateDebut}&date_fin=${dateFin}`;
    if (matricule) url += `&matricule=${matricule}`;
    if (directionId) url += `&direction_id=${directionId}`;
    return fetchApi(url);
  },
  // Détails pointage (entrées/sorties individuelles)
  getPointageDetails: (matricule, date) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/rh/pointage/${matricule}/details?date=${dateStr}`);
  }
};

// ===================================
// API DIRECTEUR
// ===================================
export const directeurApi = {
  getStats: (params = {}) => {
    const query = buildPeriodParams(params);
    return fetchApi(`/api/directeur/stats${query ? `?${query}` : ''}`);
  },
  getAgents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/directeur/agents?date=${dateStr}`);
  },
  getAgent: (matricule) => fetchApi(`/api/directeur/agent/${matricule}`),
  getAgentStats: (matricule, params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.mois) queryParams.append('mois', params.mois);
    if (params.annee) queryParams.append('annee', params.annee);
    if (params.date_debut) queryParams.append('date_debut', params.date_debut);
    if (params.date_fin) queryParams.append('date_fin', params.date_fin);
    const query = queryParams.toString();
    return fetchApi(`/api/directeur/agent/${matricule}/stats${query ? `?${query}` : ''}`);
  },
  getRetards: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/directeur/retards?date=${dateStr}`);
  },
  getAbsents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/directeur/absents?date=${dateStr}`);
  },
  getMissions: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/directeur/missions?date=${dateStr}`);
  },
  getJustificatifs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/directeur/justificatifs${query ? `?${query}` : ''}`);
  },
  createJustificatif: (data) => fetchApi('/api/directeur/justificatifs', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data)
  }),
  validerJustificatif: (id) => fetchApi(`/api/directeur/justificatifs/${id}/valider`, {
    method: 'PUT'
  }),
  rejeterJustificatif: (id, motif = '') => fetchApi(`/api/directeur/justificatifs/${id}/rejeter`, {
    method: 'PUT',
    body: JSON.stringify({ motif })
  }),
  createMission: (data) => fetchApi('/api/directeur/missions', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data),
    ...(data instanceof FormData ? {} : { headers: { 'Content-Type': 'application/json' } })
  }),
  getMotifs: () => fetchApi('/api/directeur/motifs'),
  // Détails pointage (entrées/sorties individuelles)
  getPointageDetails: (matricule, date) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/directeur/pointage/${matricule}/details?date=${dateStr}`);
  },
  // Jours exceptionnels
  getJoursExceptionnels: () => fetchApi('/api/directeur/jours-exceptionnels'),
  createJourExceptionnel: (data) => fetchApi('/api/directeur/jours-exceptionnels', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  deleteJourExceptionnel: (id) => fetchApi(`/api/directeur/jours-exceptionnels/${id}`, { method: 'DELETE' })
};

// ===================================
// API SECRETAIRE
// ===================================
export const secretaireApi = {
  getStats: (params = {}) => {
    const query = buildPeriodParams(params);
    return fetchApi(`/api/secretaire/stats${query ? `?${query}` : ''}`);
  },
  getAgents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/secretaire/agents?date=${dateStr}`);
  },
  getAgent: (matricule) => fetchApi(`/api/secretaire/agent/${matricule}`),
  getRetards: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/secretaire/retards?date=${dateStr}`);
  },
  getAbsents: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/secretaire/absents?date=${dateStr}`);
  },
  getMissions: (date = new Date()) => {
    const dateStr = date === 'all' ? 'all' : formatDate(date);
    return fetchApi(`/api/secretaire/missions?date=${dateStr}`);
  },
  getJustificatifs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/secretaire/justificatifs${query ? `?${query}` : ''}`);
  },
createJustificatif: (data) => fetchApi('/api/secretaire/justificatifs', {    method: 'POST',    body: data instanceof FormData ? data : JSON.stringify(data)  }),  getMotifs: () => fetchApi('/api/secretaire/motifs'),  createMission: (data) => fetchApi('/api/secretaire/missions', {    method: 'POST',    body: data instanceof FormData ? data : JSON.stringify(data),    ...(data instanceof FormData ? {} : { headers: { 'Content-Type': 'application/json' } })  }),
  // Détails pointage (entrées/sorties individuelles)
  getPointageDetails: (matricule, date) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/secretaire/pointage/${matricule}/details?date=${dateStr}`);
  },
  // Jours exceptionnels
  getJoursExceptionnels: () => fetchApi('/api/secretaire/jours-exceptionnels'),
  createJourExceptionnel: (data) => fetchApi('/api/secretaire/jours-exceptionnels', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  deleteJourExceptionnel: (id) => fetchApi(`/api/secretaire/jours-exceptionnels/${id}`, { method: 'DELETE' })
};

// ===================================
// API VIGILE
// ===================================
export const vigileApi = {
  getMonSite: () => fetchApi('/api/vigile/mon-site'),
  getPointages: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/vigile/mon-site/pointages?date=${dateStr}`);
  },
  getPointagesTempsReel: () => fetchApi('/api/vigile/mon-site/pointages/temps-reel'),
  getAgents: () => fetchApi('/api/vigile/mon-site/agents'),
  getStats: (date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/vigile/mon-site/stats?date=${dateStr}`);
  },
  rechercher: (query) => fetchApi(`/api/vigile/mon-site/recherche?q=${encodeURIComponent(query)}`),
  getAgentPointage: (matricule, date = new Date()) => {
    const dateStr = formatDate(date);
    return fetchApi(`/api/vigile/mon-site/agent/${matricule}/pointage?date=${dateStr}`);
  }
};

// ===================================
// API STATISTIQUES
// ===================================
export const statsApi = {
  getDashboard: () => fetchApi('/api/stats/dashboard'),
  getGlobal: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/global${query ? `?${query}` : ''}`);
  },
  getAgent: (idEmployee, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/agent/${idEmployee}${query ? `?${query}` : ''}`);
  },
  getAgentJournalier: (idEmployee, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/agent/${idEmployee}/journalier${query ? `?${query}` : ''}`);
  },
  getSite: (siteCode, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/site/${siteCode}${query ? `?${query}` : ''}`);
  },
  getSites: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/sites${query ? `?${query}` : ''}`);
  },
  getPresence: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/presence${query ? `?${query}` : ''}`);
  },
  getClassement: (type, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/classement/${type}${query ? `?${query}` : ''}`);
  },
  getAlertes: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/stats/alertes${query ? `?${query}` : ''}`);
  },
  getMensuel: (mois, annee) => fetchApi(`/api/stats/mensuel/${mois}/${annee}`)
};

// ===================================
// API DOCUMENTS
// ===================================
export const documentsApi = {
  upload: (formData) => uploadFile('/api/documents/upload', formData),
  getDocuments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/api/documents${query ? `?${query}` : ''}`);
  },
  getDocument: (id) => fetchApi(`/api/documents/${id}`),
  downloadDocument: (id) => {
    const token = storage.getAccessToken();
    return `${API_BASE_URL}/api/documents/${id}/download?token=${token}`;
  },
  deleteDocument: (id) => fetchApi(`/api/documents/${id}`, { method: 'DELETE' })
};

// ===================================
// API WEBHOOK
// ===================================
export const webhookApi = {
  health: () => fetchApi('/api/webhook/health'),
  createMission: (data, webhookKey) => fetch(`${API_BASE_URL}/api/webhook/missions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Key': webhookKey
    },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  createMissionsBulk: (data, webhookKey) => fetch(`${API_BASE_URL}/api/webhook/missions/bulk`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Key': webhookKey
    },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  deleteMission: (matricule, webhookKey) => fetch(`${API_BASE_URL}/api/webhook/missions/${matricule}`, {
    method: 'DELETE',
    headers: {
      'X-Webhook-Key': webhookKey
    }
  }).then(r => r.json())
};

// ===================================
// EXPORTS LEGACY (compatibilité)
// ===================================
export async function getDashboard(date = new Date()) {
  return rhApi.getDashboard(date);
}

export async function getAgents(date = new Date(), siteCode = null) {
  return rhApi.getAgents({ date, site_code: siteCode });
}

export async function getAgentDetail(matricule) {
  return rhApi.getAgent(matricule);
}

export async function getRetards(date = new Date()) {
  return rhApi.getRetards(date);
}

export async function getAbsents(date = new Date(), directionCode = '') {
  return rhApi.getAbsents(date, directionCode);
}

export async function getMissions(date = new Date()) {
  return rhApi.getMissions(date);
}
