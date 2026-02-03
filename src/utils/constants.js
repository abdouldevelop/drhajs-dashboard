// Définition des rôles
export const ROLES = {
  ADMIN: 'admin',
  DG: 'dg',
  RH: 'rh',
  DIRECTEUR: 'directeur',
  SECRETAIRE: 'secretaire',
  VIGILE: 'vigile'
};

// Labels des rôles pour l'affichage
export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrateur',
  [ROLES.DG]: 'Directeur Général',
  [ROLES.RH]: 'DRHAJS',
  [ROLES.DIRECTEUR]: 'Directeur',
  [ROLES.SECRETAIRE]: 'Secrétaire',
  [ROLES.VIGILE]: 'Vigile'
};

// Définition des routes
export const ROUTES = {
  // Auth
  LOGIN: '/login',

  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/utilisateurs',
  ADMIN_DIRECTIONS: '/admin/directions',
  ADMIN_SOUS_DIRECTIONS: '/admin/sous-directions',
  ADMIN_SERVICES: '/admin/services',
  ADMIN_SITES: '/admin/sites',
  ADMIN_MOTIFS: '/admin/motifs',
  ADMIN_TABLETS: '/admin/tablettes',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_PARAMETRAGE: '/admin/parametrage',
  ADMIN_JOURS_FERIES: '/admin/jours-feries',
  ADMIN_STATS: '/admin/statistiques',
  ADMIN_LOGS: '/admin/logs',

  // DG
  DG_DASHBOARD: '/dg',
  DG_STATS_DIRECTION: '/dg/par-direction',

  // RH
  RH_DASHBOARD: '/rh',
  RH_AGENTS: '/rh/agents',
  RH_AGENT_DETAIL: '/rh/agent/:matricule',
  RH_ABSENTS: '/rh/absents',
  RH_RETARDS: '/rh/retards',
  RH_MISSIONS: '/rh/missions',
  RH_JUSTIFICATIFS: '/rh/justificatifs',
  RH_POINTAGES: '/rh/pointages',
  RH_STATS: '/rh/statistiques',
  RH_RAPPORTS: '/rh/rapports',

  // Directeur
  DIRECTEUR_DASHBOARD: '/directeur',
  DIRECTEUR_AGENTS: '/directeur/agents',
  DIRECTEUR_AGENT_DETAIL: '/directeur/agent/:matricule',
  DIRECTEUR_ABSENTS: '/directeur/absents',
  DIRECTEUR_RETARDS: '/directeur/retards',
  DIRECTEUR_MISSIONS: '/directeur/missions',
  DIRECTEUR_JUSTIFICATIFS: '/directeur/justificatifs',
  DIRECTEUR_POINTAGES: '/directeur/pointages',
  DIRECTEUR_STATS: '/directeur/statistiques',
  DIRECTEUR_RAPPORTS: '/directeur/rapports',

  // Secrétaire
  SECRETAIRE_DASHBOARD: '/secretaire',
  SECRETAIRE_AGENTS: '/secretaire/agents',
  SECRETAIRE_AGENT_DETAIL: '/secretaire/agent/:matricule',
  SECRETAIRE_ABSENTS: '/secretaire/absents',
  SECRETAIRE_RETARDS: '/secretaire/retards',
  SECRETAIRE_MISSIONS: '/secretaire/missions',
  SECRETAIRE_JUSTIFICATIFS: '/secretaire/justificatifs',

  // Vigile
  VIGILE_DASHBOARD: '/vigile'
};

// Définition des permissions
export const PERMISSIONS = {
  // Statistiques
  VIEW_GLOBAL_STATS: [ROLES.DG, ROLES.RH, ROLES.ADMIN],
  VIEW_DIRECTION_STATS: [ROLES.DG, ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.ADMIN],
  VIEW_OWN_DIRECTION_ONLY: [ROLES.DIRECTEUR, ROLES.SECRETAIRE],
  VIEW_OWN_SITE_ONLY: [ROLES.VIGILE],

  // Agents
  VIEW_AGENT_NAMES: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.VIGILE, ROLES.ADMIN],
  VIEW_AGENT_DETAIL: [ROLES.RH, ROLES.DIRECTEUR, ROLES.ADMIN],
  PRINT_AGENT_PDF: [ROLES.RH, ROLES.DIRECTEUR, ROLES.ADMIN],

  // Justificatifs
  SUBMIT_JUSTIFICATIFS: [ROLES.DIRECTEUR, ROLES.SECRETAIRE, ROLES.RH],
  VALIDATE_JUSTIFICATIFS: [ROLES.RH],
  VIEW_JUSTIFICATIFS: [ROLES.RH, ROLES.DIRECTEUR, ROLES.SECRETAIRE],

  // Administration
  MANAGE_USERS: [ROLES.ADMIN],
  MANAGE_DIRECTIONS: [ROLES.ADMIN],
  MANAGE_SOUS_DIRECTIONS: [ROLES.ADMIN],
  MANAGE_SERVICES: [ROLES.ADMIN],
  MANAGE_SITES: [ROLES.ADMIN],
  MANAGE_MOTIFS: [ROLES.ADMIN],
  MANAGE_TABLETS: [ROLES.ADMIN],
  MANAGE_ROLES: [ROLES.ADMIN],
  MANAGE_PARAMETRES: [ROLES.ADMIN],
  VIEW_LOGS: [ROLES.ADMIN],
  IMPORT_DATA: [ROLES.ADMIN, ROLES.RH]
};

// Route par défaut selon le rôle
export const DEFAULT_ROUTE_BY_ROLE = {
  [ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
  [ROLES.DG]: ROUTES.DG_DASHBOARD,
  [ROLES.RH]: ROUTES.RH_DASHBOARD,
  [ROLES.DIRECTEUR]: ROUTES.DIRECTEUR_DASHBOARD,
  [ROLES.SECRETAIRE]: ROUTES.SECRETAIRE_DASHBOARD,
  [ROLES.VIGILE]: ROUTES.VIGILE_DASHBOARD
};

// Configuration des menus par rôle
export const MENU_CONFIG = {
  [ROLES.ADMIN]: [
    { id: 'dashboard', path: ROUTES.ADMIN_DASHBOARD, label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'users', path: ROUTES.ADMIN_USERS, label: 'Utilisateurs', icon: 'Users' },
    { id: 'directions', path: ROUTES.ADMIN_DIRECTIONS, label: 'Structure', icon: 'Building2' },
    { id: 'sites', path: ROUTES.ADMIN_SITES, label: 'Sites', icon: 'MapPin' },
    { id: 'tablets', path: ROUTES.ADMIN_TABLETS, label: 'Tablettes', icon: 'Tablet' },
    { id: 'roles', path: ROUTES.ADMIN_ROLES, label: 'Rôles', icon: 'Shield' },
    { id: 'parametrage', path: ROUTES.ADMIN_PARAMETRAGE, label: 'Paramétrage', icon: 'Settings' },
    { id: 'jours-feries', path: ROUTES.ADMIN_JOURS_FERIES, label: 'Jours fériés', icon: 'Calendar' },
    { id: 'stats', path: ROUTES.ADMIN_STATS, label: 'Statistiques', icon: 'BarChart3' },
    { id: 'logs', path: ROUTES.ADMIN_LOGS, label: 'Logs', icon: 'FileText' }
  ],
  [ROLES.DG]: [
    { id: 'dashboard', path: ROUTES.DG_DASHBOARD, label: 'Statistiques globales', icon: 'BarChart3' },
    { id: 'par-direction', path: ROUTES.DG_STATS_DIRECTION, label: 'Par direction', icon: 'Building2' }
  ],
  [ROLES.RH]: [
    { id: 'dashboard', path: ROUTES.RH_DASHBOARD, label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'agents', path: ROUTES.RH_AGENTS, label: 'Agents', icon: 'Users' },
    { id: 'absents', path: ROUTES.RH_ABSENTS, label: 'Absences', icon: 'UserX' },
    { id: 'pointages', path: ROUTES.RH_POINTAGES, label: 'Pointages', icon: 'Clock' },
    { id: 'justificatifs', path: ROUTES.RH_JUSTIFICATIFS, label: 'Justificatifs', icon: 'FileCheck' }
  ],
  [ROLES.DIRECTEUR]: [
    { id: 'dashboard', path: ROUTES.DIRECTEUR_DASHBOARD, label: 'Ma direction', icon: 'LayoutDashboard' },
    { id: 'agents', path: ROUTES.DIRECTEUR_AGENTS, label: 'Agents', icon: 'Users' },
    { id: 'absents', path: ROUTES.DIRECTEUR_ABSENTS, label: 'Absences', icon: 'UserX' },
    { id: 'pointages', path: ROUTES.DIRECTEUR_POINTAGES, label: 'Pointages', icon: 'Clock' },
    { id: 'justificatifs', path: ROUTES.DIRECTEUR_JUSTIFICATIFS, label: 'Justificatifs', icon: 'FileText' },
    { id: 'stats', path: ROUTES.DIRECTEUR_STATS, label: 'Statistiques', icon: 'BarChart3' }
  ],
  [ROLES.SECRETAIRE]: [
    { id: 'dashboard', path: ROUTES.SECRETAIRE_DASHBOARD, label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'agents', path: ROUTES.SECRETAIRE_AGENTS, label: 'Agents', icon: 'Users' },
    { id: 'absents', path: ROUTES.SECRETAIRE_ABSENTS, label: 'Absents', icon: 'UserX' },
    { id: 'retards', path: ROUTES.SECRETAIRE_RETARDS, label: 'Retards', icon: 'AlarmClock' },
    { id: 'missions', path: ROUTES.SECRETAIRE_MISSIONS, label: 'Missions', icon: 'Briefcase' },
    { id: 'justificatifs', path: ROUTES.SECRETAIRE_JUSTIFICATIFS, label: 'Justificatifs', icon: 'FileCheck' }
  ],
  [ROLES.VIGILE]: [
    { id: 'dashboard', path: ROUTES.VIGILE_DASHBOARD, label: 'Pointages du site', icon: 'Eye' }
  ]
};

// Statuts des justificatifs
export const JUSTIFICATIF_STATUS = {
  EN_ATTENTE: 'en_attente',
  VALIDE: 'valide',
  REJETE: 'rejete'
};

export const JUSTIFICATIF_STATUS_LABELS = {
  [JUSTIFICATIF_STATUS.EN_ATTENTE]: 'En attente',
  [JUSTIFICATIF_STATUS.VALIDE]: 'Validé',
  [JUSTIFICATIF_STATUS.REJETE]: 'Rejeté'
};

export const JUSTIFICATIF_STATUS_COLORS = {
  [JUSTIFICATIF_STATUS.EN_ATTENTE]: 'warning',
  [JUSTIFICATIF_STATUS.VALIDE]: 'success',
  [JUSTIFICATIF_STATUS.REJETE]: 'danger'
};

// Périodes pour les statistiques
export const PERIOD_OPTIONS = [
  { value: 'jour', label: 'Jour' },
  { value: 'semaine', label: 'Semaine' },
  { value: 'mois', label: 'Mois' },
  { value: 'custom', label: 'Personnalisé' }
];

// Configuration API
export const API_BASE_URL = 'https://api-pointage.stats.ci';

// Seuil d'alerte pour les tablettes (en heures)
export const TABLET_SYNC_ALERT_THRESHOLD = 18;

// Indicateurs de synchronisation tablettes
export const TABLET_SYNC_STATUS = {
  OK: { maxHours: 6, color: 'green', label: 'OK' },
  WARNING: { maxHours: 18, color: 'orange', label: 'Attention' },
  ALERT: { maxHours: Infinity, color: 'red', label: 'Alerte' }
};

// Catégories de retard
export const RETARD_CATEGORIES = {
  LEGER: { min: 1, max: 30, label: 'Léger', color: 'yellow' },
  MODERE: { min: 31, max: 60, label: 'Modéré', color: 'orange' },
  IMPORTANT: { min: 61, max: Infinity, label: 'Important', color: 'red' }
};
