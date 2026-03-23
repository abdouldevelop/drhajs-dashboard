/**
 * Configuration des routes de l'application
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { ROLES, ROUTES, DEFAULT_ROUTE_BY_ROLE } from '../utils/constants';
import ProtectedRoute, { PublicOnlyRoute } from '../components/common/ProtectedRoute';
import { useAuth } from '../contexts/AuthContext';
import { DGDateProvider } from '../contexts/DGDateContext';

// Auth
import Login from '../pages/auth/Login';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import UsersPage from '../pages/admin/UsersPage';
import DirectionsPage from '../pages/admin/DirectionsPage';
import SitesPage from '../pages/admin/SitesPage';
import MotifsPage from '../pages/admin/MotifsPage';
import TabletsPage from '../pages/admin/TabletsPage';
import RolesPage from '../pages/admin/RolesPage';
import ParametragePage from '../pages/admin/ParametragePage';
import JoursFeriesPage from '../pages/admin/JoursFeriesPage';
import StatsPage from '../pages/admin/StatsPage';
import LogsPage from '../pages/admin/LogsPage';

// DG
import DGDashboard from '../pages/dg/DGDashboard';
import DGParDirection from '../pages/dg/DGParDirection';

// RH
import RHDashboard from '../pages/rh/RHDashboard';
import RHAgents from '../pages/rh/RHAgents';
import RHAgentDetail from '../pages/rh/RHAgentDetail';
import RHAbsents from '../pages/rh/RHAbsents';
import RHRetards from '../pages/rh/RHRetards';
import RHMissions from '../pages/rh/RHMissions';
import RHJustificatifs from '../pages/rh/RHJustificatifs';
import RHEnCours from '../pages/rh/RHEnCours';
import RHPointages from '../pages/rh/RHPointages';
import RHStats from '../pages/rh/RHStats';
import RHRapports from '../pages/rh/RHRapports';
import RHBilanPresence from '../pages/rh/RHBilanPresence';

// Directeur
import DirecteurDashboard from '../pages/directeur/DirecteurDashboard';
import DirecteurAgents from '../pages/directeur/DirecteurAgents';
import DirecteurAgentDetail from '../pages/directeur/DirecteurAgentDetail';
import DirecteurAbsents from '../pages/directeur/DirecteurAbsents';
import DirecteurRetards from '../pages/directeur/DirecteurRetards';
import DirecteurMissions from '../pages/directeur/DirecteurMissions';
import DirecteurJustificatifs from '../pages/directeur/DirecteurJustificatifs';
import DirecteurPointages from '../pages/directeur/DirecteurPointages';
import DirecteurJoursExceptionnels from '../pages/directeur/DirecteurJoursExceptionnels';

// Secrétaire
import SecretaireDashboard from '../pages/secretaire/SecretaireDashboard';
import SecretaireAgents from '../pages/secretaire/SecretaireAgents';
import SecretaireAgentDetail from '../pages/secretaire/SecretaireAgentDetail';
import SecretaireAbsents from '../pages/secretaire/SecretaireAbsents';
import SecretaireRetards from '../pages/secretaire/SecretaireRetards';
import SecretaireMissions from '../pages/secretaire/SecretaireMissions';
import SecretaireJustificatifs from '../pages/secretaire/SecretaireJustificatifs';
import SecretaireJoursExceptionnels from '../pages/secretaire/SecretaireJoursExceptionnels';

// Vigile
import VigileDashboard from '../pages/vigile/VigileDashboard';

/**
 * Composant de redirection intelligente vers le dashboard approprié
 */
function SmartRedirect() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role] || ROUTES.LOGIN;
  return <Navigate to={defaultRoute} replace />;
}

/**
 * Configuration des routes de l'application
 */
export default function AppRoutes() {
  return (
    <DGDateProvider>
    <Routes>
      {/* Route publique - Login */}
      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />

      {/* Routes Admin */}
      <Route
        path={ROUTES.ADMIN_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_USERS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_DIRECTIONS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <DirectionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_SITES}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <SitesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_MOTIFS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <MotifsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_TABLETS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <TabletsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_ROLES}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <RolesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_PARAMETRAGE}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <ParametragePage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_JOURS_FERIES}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <JoursFeriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_STATS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <StatsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN_LOGS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <LogsPage />
          </ProtectedRoute>
        }
      />

      {/* Routes DG */}
      <Route
        path={ROUTES.DG_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DG, ROLES.ADMIN]}>
            <DGDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DG_STATS_DIRECTION}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DG, ROLES.ADMIN]}>
            <DGParDirection />
          </ProtectedRoute>
        }
      />

      {/* Routes RH */}
      <Route
        path={ROUTES.RH_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_AGENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHAgents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_AGENT_DETAIL}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHAgentDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_ABSENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHAbsents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_RETARDS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHRetards />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_MISSIONS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHMissions />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_JUSTIFICATIFS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHJustificatifs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rh/en-cours"
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHEnCours />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_POINTAGES}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHPointages />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_STATS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHStats />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_RAPPORTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHRapports />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.RH_BILAN_PRESENCE}
        element={
          <ProtectedRoute allowedRoles={[ROLES.RH, ROLES.ADMIN]}>
            <RHBilanPresence />
          </ProtectedRoute>
        }
      />

      {/* Routes Directeur */}
      <Route
        path={ROUTES.DIRECTEUR_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_AGENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurAgents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_AGENT_DETAIL}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurAgentDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_ABSENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurAbsents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_RETARDS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurRetards />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_MISSIONS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurMissions />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_JUSTIFICATIFS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurJustificatifs />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_POINTAGES}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurPointages />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.DIRECTEUR_JOURS_EXCEPTIONNELS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.DIRECTEUR]}>
            <DirecteurJoursExceptionnels />
          </ProtectedRoute>
        }
      />

      {/* Routes Secrétaire */}
      <Route
        path={ROUTES.SECRETAIRE_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_AGENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireAgents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_AGENT_DETAIL}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireAgentDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_ABSENTS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireAbsents />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_RETARDS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireRetards />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_MISSIONS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireMissions />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_JUSTIFICATIFS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireJustificatifs />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.SECRETAIRE_JOURS_EXCEPTIONNELS}
        element={
          <ProtectedRoute allowedRoles={[ROLES.SECRETAIRE]}>
            <SecretaireJoursExceptionnels />
          </ProtectedRoute>
        }
      />

      {/* Routes Vigile */}
      <Route
        path={ROUTES.VIGILE_DASHBOARD}
        element={
          <ProtectedRoute allowedRoles={[ROLES.VIGILE]}>
            <VigileDashboard />
          </ProtectedRoute>
        }
      />

      {/* Redirection par défaut */}
      <Route path="/" element={<SmartRedirect />} />
      <Route path="*" element={<SmartRedirect />} />
    </Routes>
    </DGDateProvider>
  );
}
