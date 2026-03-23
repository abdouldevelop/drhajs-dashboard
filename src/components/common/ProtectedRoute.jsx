/**
 * Composant de protection des routes
 * Vérifie l'authentification et les permissions avant d'afficher le contenu
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES, DEFAULT_ROUTE_BY_ROLE } from '../../utils/constants';

/**
 * Composant de chargement pendant la vérification de l'authentification
 */
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div
          className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4"
          style={{ borderColor: '#f39323', borderTopColor: 'transparent' }}
        ></div>
        <p className="text-gray-600">Chargement...</p>
      </div>
    </div>
  );
}

/**
 * Composant de route protégée
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenu à afficher si autorisé
 * @param {string[]} props.allowedRoles - Rôles autorisés à accéder à cette route
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Afficher un écran de chargement pendant la vérification
  if (loading) {
    return <LoadingScreen />;
  }

  // Si non authentifié, rediriger vers la page de connexion
  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location }}
        replace
      />
    );
  }

  // Vérifier les permissions si des rôles sont spécifiés
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      // Rediriger vers la route par défaut du rôle de l'utilisateur
      const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role] || ROUTES.LOGIN;
      return <Navigate to={defaultRoute} replace />;
    }
  }

  // Autorisé, afficher le contenu
  return children;
}

/**
 * Composant pour rediriger les utilisateurs déjà connectés
 * Utilisé pour la page de login
 */
export function PublicOnlyRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  // Si déjà authentifié, rediriger vers le dashboard approprié
  if (isAuthenticated && user) {
    const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role] || ROUTES.LOGIN;
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}
