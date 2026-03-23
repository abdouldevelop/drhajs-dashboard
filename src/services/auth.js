/**
 * Service d'authentification
 * Gère la connexion, déconnexion et le refresh des tokens
 */

import { storage } from './storage';
import { API_BASE_URL } from '../utils/constants';

export const authService = {
  /**
   * Connexion utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Promise<Object>} Données utilisateur
   */
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Email ou mot de passe incorrect');
    }

    // Sauvegarder les tokens et l'utilisateur
    storage.saveAuthData(
      data.data.accessToken,
      data.data.refreshToken,
      data.data.user
    );

    return data.data.user;
  },

  /**
   * Déconnexion utilisateur
   */
  async logout() {
    const token = storage.getAccessToken();

    // Appeler l'API de logout si on a un token
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        // Ignorer les erreurs de logout côté serveur
        console.error('Erreur lors du logout:', error);
      }
    }

    // Nettoyer le stockage local
    storage.clearAll();
  },

  /**
   * Rafraîchir le token d'accès
   * @returns {Promise<string>} Nouveau access token
   */
  async refreshToken() {
    const refreshToken = storage.getRefreshToken();

    if (!refreshToken) {
      throw new Error('Pas de refresh token disponible');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refreshToken })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      // Si le refresh échoue, déconnecter l'utilisateur
      storage.clearAll();
      throw new Error('Session expirée, veuillez vous reconnecter');
    }

    // Mettre à jour les tokens
    storage.setAccessToken(data.data.accessToken);
    storage.setRefreshToken(data.data.refreshToken);

    return data.data.accessToken;
  },

  /**
   * Récupérer les informations de l'utilisateur connecté
   * @returns {Promise<Object>} Données utilisateur
   */
  async getMe() {
    const token = storage.getAccessToken();

    if (!token) {
      throw new Error('Non authentifié');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Erreur lors de la récupération du profil');
    }

    // Mettre à jour les données utilisateur en local
    storage.setUser(data.data);

    return data.data;
  },

  /**
   * Changer le mot de passe
   * @param {string} currentPassword - Mot de passe actuel
   * @param {string} newPassword - Nouveau mot de passe
   * @returns {Promise<void>}
   */
  async changePassword(currentPassword, newPassword) {
    const token = storage.getAccessToken();

    if (!token) {
      throw new Error('Non authentifié');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Erreur lors du changement de mot de passe');
    }

    return data;
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   * @returns {boolean}
   */
  isAuthenticated() {
    return storage.isAuthenticated();
  },

  /**
   * Récupérer l'utilisateur actuel depuis le stockage local
   * @returns {Object|null}
   */
  getCurrentUser() {
    return storage.getUser();
  },

  /**
   * Récupérer le rôle de l'utilisateur actuel
   * @returns {string|null}
   */
  getCurrentUserRole() {
    const user = storage.getUser();
    return user?.role || null;
  }
};

export default authService;
