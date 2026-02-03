/**
 * Context d'authentification
 * Fournit l'état d'authentification et les fonctions de connexion/déconnexion
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth';
import { storage } from '../services/storage';

// Création du context
const AuthContext = createContext(null);

/**
 * Provider d'authentification
 * Encapsule l'application et fournit l'état d'authentification
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Vérifier si l'utilisateur est déjà connecté au chargement
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = storage.getUser();
        const token = storage.getAccessToken();

        if (storedUser && token) {
          // Vérifier la validité du token en appelant /me
          try {
            const freshUser = await authService.getMe();
            setUser(freshUser);
          } catch {
            // Token access expiré, tenter le refresh
            const refreshToken = storage.getRefreshToken();
            if (refreshToken) {
              try {
                await authService.refreshToken();
                const freshUser = await authService.getMe();
                setUser(freshUser);
              } catch {
                // Refresh échoué, session invalide
                storage.clearAll();
                setUser(null);
              }
            } else {
              storage.clearAll();
              setUser(null);
            }
          }
        }
      } catch (err) {
        console.error('Erreur initialisation auth:', err);
        storage.clearAll();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Écouter les déconnexions forcées (token expiré pendant un appel API)
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      setError(null);
    };
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  /**
   * Connexion
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>} Données utilisateur
   */
  const login = useCallback(async (email, password) => {
    setError(null);
    setLoading(true);

    try {
      const loggedUser = await authService.login(email, password);
      setUser(loggedUser);
      return loggedUser;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Déconnexion
   */
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setError(null);
      setLoading(false);
    }
  }, []);

  /**
   * Mettre à jour les données utilisateur
   * @param {Object} userData
   */
  const updateUser = useCallback((userData) => {
    setUser(userData);
    storage.setUser(userData);
  }, []);

  /**
   * Effacer les erreurs
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Vérifier si l'utilisateur a une permission spécifique
   * @param {string[]} allowedRoles - Rôles autorisés
   * @returns {boolean}
   */
  const hasPermission = useCallback((allowedRoles) => {
    if (!user || !allowedRoles) return false;
    return allowedRoles.includes(user.role);
  }, [user]);

  /**
   * Vérifier si l'utilisateur appartient à une direction spécifique
   * @param {string} directionId
   * @returns {boolean}
   */
  const isInDirection = useCallback((directionId) => {
    if (!user || !user.direction) return false;
    return user.direction.id === directionId;
  }, [user]);

  // Valeur du context
  const value = {
    // État
    user,
    loading,
    error,
    isAuthenticated: !!user,

    // Actions
    login,
    logout,
    updateUser,
    clearError,

    // Helpers
    hasPermission,
    isInDirection
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook pour utiliser le context d'authentification
 * @returns {Object} Context d'authentification
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }

  return context;
}

export default AuthContext;
