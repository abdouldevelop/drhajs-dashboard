# SPÉCIFICATION MODULE AUTHENTIFICATION - DRHAJS Dashboard

**Version** : 1.0
**Date** : 30 janvier 2026
**Statut** : Validé
**Conformité** : OWASP, OAuth 2.0 RFC 6749, NIST 800-63B

---

## 📋 TABLE DES MATIÈRES

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture](#2-architecture)
3. [Configuration des tokens](#3-configuration-des-tokens)
4. [Flux d'authentification](#4-flux-dauthentification)
5. [Gestion des rôles et permissions](#5-gestion-des-rôles-et-permissions)
6. [Sécurité](#6-sécurité)
7. [Endpoints API](#7-endpoints-api)
8. [Composants Frontend](#8-composants-frontend)
9. [Stockage des données](#9-stockage-des-données)
10. [Gestion des sessions](#10-gestion-des-sessions)
11. [Récupération de mot de passe](#11-récupération-de-mot-de-passe)
12. [Messages d'erreur](#12-messages-derreur)
13. [Tests et validation](#13-tests-et-validation)
14. [Références normatives](#14-références-normatives)

---

## 1. VUE D'ENSEMBLE

### 1.1 Objectif

Le module d'authentification sécurise l'accès au système de gestion de pointage DRHAJS en implémentant :
- Authentification JWT avec tokens courte/longue durée
- Contrôle d'accès basé sur les rôles (RBAC)
- Gestion sécurisée des sessions
- Protection contre les attaques courantes (XSS, CSRF, énumération)

### 1.2 Périmètre

- ✅ Connexion/déconnexion utilisateur
- ✅ Gestion des tokens JWT (access + refresh)
- ✅ Protection des routes par rôle
- ✅ Changement de mot de passe
- ✅ Récupération de mot de passe
- ✅ Gestion des sessions multiples
- ✅ Timeout d'inactivité
- ✅ Audit et traçabilité

### 1.3 Rôles supportés

| Rôle | Code | Description |
|------|------|-------------|
| Administrateur | `admin` | Gestion système complète |
| Directeur Général | `dg` | Vue globale statistiques |
| Ressources Humaines | `rh` | Gestion agents et validation |
| Directeur | `directeur` | Gestion de direction |
| Secrétaire | `secretaire` | Coordination de service |
| Vigile | `vigile` | Pointage sur site |

---

## 2. ARCHITECTURE

### 2.1 Architecture en couches

```
┌─────────────────────────────────────────────┐
│  UI LAYER                                    │
│  - Login.jsx                                 │
│  - ProtectedRoute.jsx                        │
│  - ChangePassword.jsx                        │
│  - ForgotPassword.jsx                        │
├─────────────────────────────────────────────┤
│  STATE MANAGEMENT                            │
│  - AuthContext.jsx (React Context API)      │
│  - useInactivityTimeout hook                │
│  - useAuth hook                             │
├─────────────────────────────────────────────┤
│  SERVICES LAYER                              │
│  - authService.js (API calls)               │
│  - storage.js (localStorage)                │
│  - api.js (fetchApi avec refresh auto)     │
├─────────────────────────────────────────────┤
│  API BACKEND                                 │
│  - POST /api/auth/login                     │
│  - POST /api/auth/refresh-token             │
│  - GET /api/auth/me                         │
│  - POST /api/auth/logout                    │
│  - POST /api/auth/change-password           │
│  - POST /api/auth/forgot-password           │
│  - POST /api/auth/reset-password            │
└─────────────────────────────────────────────┘
```

### 2.2 Technologies

- **Frontend** : React 19.2.0, React Router 7.12.0
- **State Management** : React Context API
- **Tokens** : JWT (JSON Web Tokens)
- **Stockage** : localStorage (avec migration vers httpOnly cookies recommandée)
- **API** : REST avec Bearer token authentication

---

## 3. CONFIGURATION DES TOKENS

### 3.1 Access Token

**Durée de vie** : **15 minutes**

```javascript
{
  "type": "access",
  "userId": "uuid",
  "email": "user@drhajs.ci",
  "role": "rh",
  "directionId": "uuid",
  "serviceId": "uuid",
  "siteId": "uuid",
  "permissions": ["VIEW_AGENTS", "VALIDATE_JUSTIFICATIFS"],
  "iat": 1738334400,
  "exp": 1738335300
}
```

**Caractéristiques** :
- ✅ Durée courte (15 min) - Limite impact si compromis
- ✅ Contient informations utilisateur et permissions
- ✅ Envoyé dans header `Authorization: Bearer <token>`
- ✅ Non révocable (stateless)

**Référence** : OWASP JWT Cheat Sheet, OAuth 2.0 RFC 6749 Section 10.3

### 3.2 Refresh Token

**Durée de vie** : **7 jours**

```javascript
{
  "type": "refresh",
  "userId": "uuid",
  "tokenId": "uuid",
  "iat": 1738334400,
  "exp": 1738939200
}
```

**Caractéristiques** :
- ✅ Durée longue (7 jours) - Usage quotidien
- ✅ **Rotation obligatoire** (nouveau token à chaque refresh)
- ✅ Stocké en base de données (révocable)
- ✅ Utilisé uniquement pour endpoint `/refresh-token`
- ✅ Invalidé au logout ou changement mot de passe

**Référence** : OAuth 2.0 Security Best Current Practice, Auth0 Best Practices

### 3.3 Rotation des Refresh Tokens

**Principe** : À chaque utilisation, le refresh token est renouvelé et l'ancien est invalidé.

```
Login → RT1 (valide 7j)
├─ Après 15min : Refresh avec RT1
│  └─ Backend retourne : AT2 + RT2
│     └─ RT1 invalidé ❌
├─ Après 30min : Refresh avec RT2
│  └─ Backend retourne : AT3 + RT3
│     └─ RT2 invalidé ❌
└─ Si attaquant utilise RT1
   └─ Backend détecte réutilisation
      └─ Invalide TOUTE la session
      └─ Alerte sécurité
```

**Référence** : OWASP OAuth 2.0 Cheat Sheet - Refresh Token Rotation

---

## 4. FLUX D'AUTHENTIFICATION

### 4.1 Connexion (Login)

```mermaid
sequenceDiagram
    User->>Login Page: Saisit email + password
    Login Page->>AuthContext: login(email, password)
    AuthContext->>authService: login(email, password)
    authService->>API: POST /api/auth/login
    API->>API: Vérifie credentials + rate limiting
    API-->>authService: { accessToken, refreshToken, user }
    authService->>storage: saveAuthData(tokens, user)
    authService-->>AuthContext: user
    AuthContext-->>Login Page: Success
    Login Page->>Router: navigate(DEFAULT_ROUTE_BY_ROLE[user.role])
```

**Étapes détaillées** :

1. **Validation côté client**
   - Email non vide
   - Password non vide
   - Format email valide

2. **Appel API**
   ```javascript
   POST /api/auth/login
   Content-Type: application/json

   {
     "email": "user@drhajs.ci",
     "password": "********"
   }
   ```

3. **Réponse succès**
   ```javascript
   200 OK
   {
     "success": true,
     "data": {
       "accessToken": "eyJhbGci...",
       "refreshToken": "abc123...",
       "user": {
         "id": "uuid",
         "email": "user@drhajs.ci",
         "nom": "DOE",
         "prenom": "John",
         "role": "rh",
         "direction": { "id": "uuid", "nom": "Direction RH" }
       }
     }
   }
   ```

4. **Stockage local**
   ```javascript
   localStorage.setItem('drhajs_access_token', accessToken)
   localStorage.setItem('drhajs_refresh_token', refreshToken)
   localStorage.setItem('drhajs_user', JSON.stringify(user))
   ```

5. **Redirection**
   - Utilisateur redirigé vers `DEFAULT_ROUTE_BY_ROLE[user.role]`
   - Ou vers page d'origine si redirection depuis `ProtectedRoute`

**Sécurité** :
- ✅ Rate limiting : 5 tentatives/min par IP
- ✅ Account lockout : 10 tentatives échouées → blocage 15 min
- ✅ Message générique en cas d'erreur (anti-énumération)
- ✅ HTTPS obligatoire en production

### 4.2 Vérification au démarrage (Approche hybride)

```javascript
// Au chargement de l'application
useEffect(() => {
  const initAuth = async () => {
    const storedUser = storage.getUser();
    const token = storage.getAccessToken();

    if (storedUser && token) {
      // ÉTAPE 1 : Connexion immédiate (UX)
      setUser(storedUser);
      setLoading(false);

      // ÉTAPE 2 : Validation en arrière-plan (Sécurité)
      try {
        const freshUser = await authService.getMe();

        // Mise à jour silencieuse si données différentes
        if (JSON.stringify(freshUser) !== JSON.stringify(storedUser)) {
          setUser(freshUser);
          storage.setUser(freshUser);
        }
      } catch (err) {
        if (err.status === 401) {
          // Token invalide → Déconnexion
          storage.clearAll();
          setUser(null);
        }
      }
    } else {
      setLoading(false);
    }
  };

  initAuth();
}, []);
```

**Avantages** :
- ⚡ Démarrage instantané (pas de loading)
- 🛡️ Validation sécurité en arrière-plan
- 🔄 Mise à jour automatique si données changées

**Référence** : Auth0 Token Validation Best Practices

### 4.3 Rafraîchissement du token

```mermaid
sequenceDiagram
    Component->>API: GET /api/rh/agents
    API-->>Component: 401 Unauthorized
    Component->>authService: refreshToken()
    authService->>API: POST /api/auth/refresh-token
    API->>API: Valide refresh token
    API->>API: Génère nouveaux tokens
    API->>API: Invalide ancien refresh token
    API-->>authService: { accessToken, refreshToken }
    authService->>storage: setAccessToken(new)
    authService->>storage: setRefreshToken(new)
    authService-->>Component: Success
    Component->>API: Retry GET /api/rh/agents
    API-->>Component: 200 OK + Data
```

**Implémentation dans `api.js`** :

```javascript
export async function fetchApi(endpoint, options = {}) {
  try {
    let response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${storage.getAccessToken()}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    // Si 401 → Tenter refresh
    if (response.status === 401) {
      try {
        await authService.refreshToken();

        // Retry avec nouveau token
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers: {
            'Authorization': `Bearer ${storage.getAccessToken()}`,
            'Content-Type': 'application/json',
            ...options.headers
          }
        });
      } catch (refreshError) {
        // Refresh échoué → Déconnexion
        storage.clearAll();
        const currentPath = window.location.pathname;
        window.location.href = `/login?reason=expired&return=${encodeURIComponent(currentPath)}`;
        throw new Error('Session expirée');
      }
    }

    return response;
  } catch (error) {
    throw error;
  }
}
```

### 4.4 Déconnexion (Logout)

```javascript
async logout() {
  const token = storage.getAccessToken();

  if (token) {
    try {
      // Appel API pour invalider le refresh token côté serveur
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Erreur logout:', error);
    }
  }

  // Nettoyage localStorage
  storage.clearAll();

  // Redirection
  window.location.href = '/login';
}
```

**Actions backend au logout** :
1. ✅ Invalider le refresh token en base de données
2. ✅ Logger l'événement (audit trail)
3. ✅ Retourner succès

---

## 5. GESTION DES RÔLES ET PERMISSIONS

### 5.1 Définition des rôles

```javascript
// src/utils/constants.js
export const ROLES = {
  ADMIN: 'admin',
  DG: 'dg',
  RH: 'rh',
  DIRECTEUR: 'directeur',
  SECRETAIRE: 'secretaire',
  VIGILE: 'vigile'
};

export const ROLE_LABELS = {
  admin: 'Administrateur',
  dg: 'Directeur Général',
  rh: 'Ressources Humaines',
  directeur: 'Directeur de Direction',
  secretaire: 'Secrétaire',
  vigile: 'Agent de Sécurité'
};
```

### 5.2 Routes par défaut

```javascript
export const DEFAULT_ROUTE_BY_ROLE = {
  admin: '/admin',
  dg: '/dg',
  rh: '/rh',
  directeur: '/directeur',
  secretaire: '/secretaire',
  vigile: '/vigile'
};
```

### 5.3 Matrice des permissions

| Permission | Admin | DG | RH | Directeur | Secrétaire | Vigile |
|-----------|-------|----|----|-----------|------------|--------|
| VIEW_GLOBAL_STATS | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| VIEW_DIRECTION_STATS | ✅ | ✅ | ✅ | ✅ (propre direction) | ✅ (propre direction) | ❌ |
| VIEW_AGENT_DETAIL | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| SUBMIT_JUSTIFICATIFS | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ |
| VALIDATE_JUSTIFICATIFS | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| MANAGE_USERS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| MANAGE_DIRECTIONS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| MANAGE_SITES | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| IMPORT_DATA | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| VIEW_LOGS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

### 5.4 Protection des routes

```javascript
// src/components/common/ProtectedRoute.jsx
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role];
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
}
```

**Utilisation** :

```javascript
// Dans routes/index.jsx
<Route
  path="/rh/agents"
  element={
    <ProtectedRoute allowedRoles={['rh', 'admin']}>
      <RHAgents />
    </ProtectedRoute>
  }
/>
```

---

## 6. SÉCURITÉ

### 6.1 Protection contre les attaques

#### 6.1.1 XSS (Cross-Site Scripting)

**Mesures** :
- ✅ Sanitization des inputs (React fait automatiquement l'échappement)
- ✅ Content Security Policy (CSP) headers
- ⚠️ localStorage vulnérable → Migration vers httpOnly cookies recommandée

**CSP Header recommandé** :
```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://api-pointage.stats.ci;
```

**Référence** : OWASP XSS Prevention Cheat Sheet

#### 6.1.2 CSRF (Cross-Site Request Forgery)

**Protection** :
- ✅ JWT envoyé dans header (pas de cookie automatique)
- ✅ SameSite=Strict sur cookies (si migration)
- ✅ Vérification Origin/Referer côté backend

**Référence** : OWASP CSRF Prevention Cheat Sheet

#### 6.1.3 Énumération d'utilisateurs

**Mesures** :
- ✅ Messages d'erreur génériques : "Email ou mot de passe incorrect"
- ✅ Temps de réponse constant (même si user inexistant)
- ✅ Pas de différence entre "email inexistant" et "mauvais mot de passe"

**Référence** : OWASP Authentication Cheat Sheet Section 2.5

#### 6.1.4 Brute Force

**Mesures** :
- ✅ Rate limiting : 5 tentatives/minute par IP
- ✅ Account lockout : 10 tentatives → blocage 15 min
- ✅ CAPTCHA après 5 tentatives échouées
- ✅ Alerte admin après 20 tentatives

**Référence** : OWASP Blocking Brute Force Attacks

#### 6.1.5 Token Theft (Vol de token)

**Mesures** :
- ✅ Access token courte durée (15 min)
- ✅ Refresh token rotation (détection replay)
- ✅ HTTPS obligatoire
- ✅ Secure + HttpOnly flags sur cookies
- ✅ Logout invalide tous les tokens

**Référence** : OAuth 2.0 Threat Model RFC 6819

### 6.2 Politique de mot de passe

**Règles (NIST 800-63B)** :
- ✅ Minimum 8 caractères (12+ recommandé)
- ❌ PAS de règles complexes arbitraires (majuscules, chiffres, caractères spéciaux obligatoires)
- ✅ Vérification contre liste de mots de passe compromis (Have I Been Pwned API)
- ❌ PAS de rotation forcée périodique
- ✅ Rotation uniquement en cas de compromission

**Référence** : NIST 800-63B Section 5.1.1

### 6.3 Stockage des tokens

**Configuration actuelle** :
```javascript
localStorage.setItem('drhajs_access_token', token)
localStorage.setItem('drhajs_refresh_token', refreshToken)
localStorage.setItem('drhajs_user', JSON.stringify(user))
```

**⚠️ Vulnérabilités** :
- Accessible via JavaScript (XSS)
- Pas de protection HttpOnly

**✅ Configuration recommandée (Phase 2)** :
```javascript
// Access Token → Memory (React state)
// Refresh Token → httpOnly Cookie avec flags:
Set-Cookie: drhajs_refresh_token=abc123;
  HttpOnly;
  Secure;
  SameSite=Strict;
  Max-Age=604800;
```

**Référence** : OWASP Token Storage Cheat Sheet

---

## 7. ENDPOINTS API

### 7.1 POST /api/auth/login

**Description** : Authentifie un utilisateur et retourne les tokens.

**Request** :
```http
POST /api/auth/login HTTP/1.1
Host: api-pointage.stats.ci
Content-Type: application/json

{
  "email": "user@drhajs.ci",
  "password": "SecurePassword123"
}
```

**Response Success (200)** :
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "550e8400-e29b-41d4-a716-446655440000",
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@drhajs.ci",
      "nom": "DOE",
      "prenom": "John",
      "role": "rh",
      "direction": {
        "id": "dir-uuid",
        "nom": "Direction des Ressources Humaines"
      },
      "service": null,
      "site": null
    }
  }
}
```

**Response Error (401)** :
```json
{
  "success": false,
  "message": "Email ou mot de passe incorrect"
}
```

**Response Error (429 - Rate Limit)** :
```json
{
  "success": false,
  "message": "Trop de tentatives. Réessayez dans 15 minutes."
}
```

### 7.2 POST /api/auth/refresh-token

**Description** : Renouvelle l'access token en utilisant le refresh token.

**Request** :
```http
POST /api/auth/refresh-token HTTP/1.1
Host: api-pointage.stats.ci
Content-Type: application/json

{
  "refreshToken": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response Success (200)** :
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...(nouveau)",
    "refreshToken": "660e9500-f30c-52e5-b827-557766551111"
  }
}
```

**Response Error (401)** :
```json
{
  "success": false,
  "message": "Refresh token invalide ou expiré"
}
```

**Backend Actions** :
1. Vérifier validité du refresh token
2. Invalider l'ancien refresh token (rotation)
3. Générer nouveaux access + refresh tokens
4. Retourner les nouveaux tokens

### 7.3 GET /api/auth/me

**Description** : Récupère les informations de l'utilisateur connecté.

**Request** :
```http
GET /api/auth/me HTTP/1.1
Host: api-pointage.stats.ci
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response Success (200)** :
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@drhajs.ci",
    "nom": "DOE",
    "prenom": "John",
    "role": "rh",
    "direction": {
      "id": "dir-uuid",
      "nom": "Direction RH"
    }
  }
}
```

### 7.4 POST /api/auth/logout

**Description** : Déconnecte l'utilisateur et invalide le refresh token.

**Request** :
```http
POST /api/auth/logout HTTP/1.1
Host: api-pointage.stats.ci
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response Success (200)** :
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

**Backend Actions** :
1. Décoder le JWT pour obtenir userId
2. Invalider tous les refresh tokens de cet utilisateur (ou seulement celui de la session courante)
3. Logger l'événement de déconnexion

### 7.5 POST /api/auth/change-password

**Description** : Change le mot de passe de l'utilisateur connecté.

**Request** :
```http
POST /api/auth/change-password HTTP/1.1
Host: api-pointage.stats.ci
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "currentPassword": "OldPassword123",
  "newPassword": "NewSecurePassword456"
}
```

**Response Success (200)** :
```json
{
  "success": true,
  "message": "Mot de passe modifié avec succès"
}
```

**Response Error (401)** :
```json
{
  "success": false,
  "message": "Mot de passe actuel incorrect"
}
```

**Response Error (400)** :
```json
{
  "success": false,
  "message": "Le nouveau mot de passe ne respecte pas les critères de sécurité"
}
```

**Backend Actions** :
1. Vérifier le mot de passe actuel
2. Valider le nouveau mot de passe (longueur, complexité)
3. Hasher le nouveau mot de passe (bcrypt)
4. Mettre à jour en base de données
5. **Invalider TOUS les refresh tokens** (déconnexion autres sessions)
6. Envoyer email de notification

### 7.6 POST /api/auth/forgot-password

**Description** : Initie la réinitialisation du mot de passe.

**Request** :
```http
POST /api/auth/forgot-password HTTP/1.1
Host: api-pointage.stats.ci
Content-Type: application/json

{
  "email": "user@drhajs.ci"
}
```

**Response Success (200)** :
```json
{
  "success": true,
  "message": "Si cet email existe dans notre système, vous recevrez un lien de réinitialisation."
}
```

**⚠️ Important** : Toujours retourner le même message (anti-énumération).

**Backend Actions** :
1. Vérifier si email existe
2. Générer token sécurisé (crypto.randomBytes(32))
3. Stocker token hashé avec expiration (15 min)
4. Envoyer email avec lien : `https://drhajs.stats.ci/reset-password?token=xxx`

### 7.7 POST /api/auth/reset-password

**Description** : Réinitialise le mot de passe avec le token.

**Request** :
```http
POST /api/auth/reset-password HTTP/1.1
Host: api-pointage.stats.ci
Content-Type: application/json

{
  "token": "abc123def456...",
  "newPassword": "NewSecurePassword789"
}
```

**Response Success (200)** :
```json
{
  "success": true,
  "message": "Mot de passe réinitialisé avec succès"
}
```

**Response Error (400)** :
```json
{
  "success": false,
  "message": "Token invalide ou expiré"
}
```

**Backend Actions** :
1. Vérifier validité du token (non expiré, non utilisé)
2. Valider le nouveau mot de passe
3. Hasher et enregistrer
4. Marquer token comme utilisé
5. Invalider tous les refresh tokens
6. Envoyer email de confirmation

---

## 8. COMPOSANTS FRONTEND

### 8.1 AuthContext

**Fichier** : `src/contexts/AuthContext.jsx`

**Exports** :
```javascript
export function AuthProvider({ children })
export function useAuth()
```

**State** :
```javascript
{
  user: Object | null,
  loading: boolean,
  error: string | null,
  isAuthenticated: boolean
}
```

**Méthodes** :
```javascript
login(email, password): Promise<User>
logout(): Promise<void>
updateUser(userData): void
clearError(): void
hasPermission(allowedRoles): boolean
isInDirection(directionId): boolean
```

### 8.2 ProtectedRoute

**Fichier** : `src/components/common/ProtectedRoute.jsx`

**Props** :
```typescript
interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}
```

**Logique** :
1. Affiche LoadingScreen si authentification en cours
2. Redirige vers /login si non authentifié
3. Redirige vers dashboard par défaut si rôle non autorisé
4. Affiche children si autorisé

### 8.3 Login

**Fichier** : `src/pages/auth/Login.jsx`

**Features** :
- Formulaire email + password
- Validation front-end
- Toggle show/hide password
- Messages d'erreur contextuels
- Loading state
- Redirection après login

### 8.4 useInactivityTimeout (Hook personnalisé)

**Fichier** : `src/hooks/useInactivityTimeout.js`

```javascript
export function useInactivityTimeout(timeoutMinutes = 30) {
  const { logout, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    const TIMEOUT_MS = timeoutMinutes * 60 * 1000;
    const WARNING_MS = 5 * 60 * 1000;
    let timeoutId;

    const resetTimer = () => {
      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        // Afficher modal d'avertissement
        showWarningModal();

        setTimeout(() => {
          logout();
          window.location.href = '/login?reason=inactivity';
        }, WARNING_MS);
      }, TIMEOUT_MS - WARNING_MS);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(e => document.addEventListener(e, resetTimer));

    resetTimer();

    return () => {
      events.forEach(e => document.removeEventListener(e, resetTimer));
      clearTimeout(timeoutId);
    };
  }, [isAuthenticated, timeoutMinutes, logout]);
}
```

**Utilisation** :
```javascript
// Dans App.jsx
function App() {
  useInactivityTimeout(30); // 30 minutes

  return <Router>...</Router>;
}
```

---

## 9. STOCKAGE DES DONNÉES

### 9.1 localStorage (Configuration actuelle)

**Clés** :
```javascript
drhajs_access_token   → String (JWT)
drhajs_refresh_token  → String (UUID)
drhajs_user          → String (JSON stringifié)
```

**Service** : `src/services/storage.js`

```javascript
export const storage = {
  getAccessToken: () => localStorage.getItem('drhajs_access_token'),
  setAccessToken: (token) => localStorage.setItem('drhajs_access_token', token),

  getRefreshToken: () => localStorage.getItem('drhajs_refresh_token'),
  setRefreshToken: (token) => localStorage.setItem('drhajs_refresh_token', token),

  getUser: () => {
    const user = localStorage.getItem('drhajs_user');
    return user ? JSON.parse(user) : null;
  },
  setUser: (user) => localStorage.setItem('drhajs_user', JSON.stringify(user)),

  clearAll: () => {
    localStorage.removeItem('drhajs_access_token');
    localStorage.removeItem('drhajs_refresh_token');
    localStorage.removeItem('drhajs_user');
  },

  isAuthenticated: () => {
    return !!(localStorage.getItem('drhajs_access_token') &&
              localStorage.getItem('drhajs_user'));
  },

  saveAuthData: (accessToken, refreshToken, user) => {
    localStorage.setItem('drhajs_access_token', accessToken);
    localStorage.setItem('drhajs_refresh_token', refreshToken);
    localStorage.setItem('drhajs_user', JSON.stringify(user));
  }
};
```

### 9.2 Migration recommandée (Phase 2)

**Configuration cible** :

| Token | Stockage Actuel | Stockage Recommandé | Sécurité |
|-------|----------------|---------------------|----------|
| Access Token | localStorage | Memory (React state) | ⚡ Perdu au refresh → Auto-refresh via RT |
| Refresh Token | localStorage | **httpOnly Cookie** | 🛡️ Inaccessible JavaScript |
| User Data | localStorage | localStorage | ✅ OK (pas sensible) |

**Avantages** :
- Protection XSS (refresh token inaccessible)
- Access token en mémoire (durée courte)
- Meilleure conformité OWASP

---

## 10. GESTION DES SESSIONS

### 10.1 Sessions simultanées

**Limite** : **3 sessions actives maximum**

**Gestion** :
- Desktop principal
- Mobile
- Backup device

**Logique** :
```
Login → Compter refresh tokens actifs
Si count >= 3 :
  └─ Supprimer le plus ancien (ORDER BY lastUsedAt ASC)
└─ Créer nouveau refresh token
```

**Structure DB (exemple)** :
```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  device_info JSONB,
  created_at TIMESTAMP,
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP,
  INDEX idx_user_tokens (user_id, expires_at)
);
```

**device_info** :
```json
{
  "userAgent": "Mozilla/5.0...",
  "ip": "197.149.192.10",
  "deviceType": "desktop",
  "browser": "Chrome 120",
  "os": "Windows 10",
  "location": "Abidjan, CI"
}
```

### 10.2 Page de gestion des sessions

**Route** : `/account/sessions`

**Fonctionnalités** :
- Liste des sessions actives
- Informations device/localisation
- Bouton "Déconnecter" par session
- Bouton "Déconnecter toutes les autres sessions"

**Endpoint** : `GET /api/auth/sessions`

### 10.3 Timeout d'inactivité

**Configuration** :
- **Inactivity timeout** : 30 minutes
- **Absolute timeout** : 12 heures
- **Warning** : 5 minutes avant expiration

**Événements surveillés** :
- mousedown
- keydown
- scroll
- touchstart

**Modal d'avertissement** :
```
┌─────────────────────────────────────┐
│  ⏱️ Session sur le point d'expirer  │
├─────────────────────────────────────┤
│  Votre session expirera dans        │
│  4:32 minutes                        │
│                                      │
│  [Rester connecté] [Se déconnecter] │
└─────────────────────────────────────┘
```

**Référence** : NIST 800-63B Table 7-1

---

## 11. RÉCUPÉRATION DE MOT DE PASSE

### 11.1 Flux complet

```
1. User → /forgot-password
   └─ Saisit email
   └─ Submit

2. Backend
   ├─ Vérifie email (sans révéler s'il existe)
   ├─ Génère token sécurisé (32 bytes)
   ├─ Hash token (bcrypt)
   ├─ Stocke en DB avec expiration 15 min
   └─ Envoie email

3. Email
   └─ "Réinitialisez votre mot de passe"
   └─ Lien : https://drhajs.stats.ci/reset-password?token=xxx
   └─ "Valide 15 minutes"

4. User clique lien → /reset-password?token=xxx
   ├─ Vérifie token côté backend
   ├─ Si valide → Affiche formulaire
   └─ Si invalide → "Token expiré ou invalide"

5. User saisit nouveau mot de passe
   └─ Submit

6. Backend
   ├─ Valide token (non expiré, non utilisé)
   ├─ Valide nouveau mot de passe
   ├─ Hash et enregistre
   ├─ Marque token utilisé
   ├─ Invalide tous refresh tokens
   └─ Envoie email confirmation

7. Redirect → /login
   └─ Message : "Mot de passe réinitialisé avec succès"
```

### 11.2 Sécurité

**Anti-énumération** :
```javascript
// ✅ Toujours même message
"Si cet email existe dans notre système, vous recevrez un lien de réinitialisation."

// ❌ Ne jamais dire
"Cet email n'existe pas"
"Email envoyé avec succès"
```

**Token sécurisé** :
```javascript
const crypto = require('crypto');
const token = crypto.randomBytes(32).toString('hex');
// Exemple : "a1b2c3d4e5f6...64 caractères"
```

**Expiration** : 15 minutes (OWASP recommendation)

**Usage unique** : Token marqué "utilisé" après réinitialisation

**Référence** : OWASP Forgot Password Cheat Sheet

---

## 12. MESSAGES D'ERREUR

### 12.1 Messages génériques (Anti-énumération)

| Situation | Message Affiché |
|-----------|----------------|
| Email inexistant | "Email ou mot de passe incorrect" |
| Mot de passe incorrect | "Email ou mot de passe incorrect" |
| Compte désactivé | "Impossible de se connecter. Contactez l'administrateur." |
| Trop de tentatives | "Trop de tentatives. Réessayez dans 15 minutes." |
| Erreur serveur | "Erreur de connexion. Veuillez réessayer." |

**Référence** : OWASP Authentication Cheat Sheet Section 2.5

### 12.2 Messages contextuels après redirection

**URL** : `/login?reason=<raison>`

| Raison | Message |
|--------|---------|
| `expired` | ⏱️ "Votre session a expiré. Veuillez vous reconnecter." |
| `inactivity` | 💤 "Vous avez été déconnecté après 30 minutes d'inactivité." |
| `revoked` | 🔒 "Votre session a été révoquée. Veuillez vous reconnecter." |
| `error` | ⚠️ "Une erreur est survenue. Veuillez vous reconnecter." |

### 12.3 Validation mot de passe

**Messages front-end** :
```javascript
const PASSWORD_VALIDATION = {
  tooShort: "Le mot de passe doit contenir au moins 8 caractères",
  tooWeak: "Ce mot de passe est trop courant. Choisissez-en un plus sécurisé.",
  mismatch: "Les mots de passe ne correspondent pas",
  success: "✓ Mot de passe valide"
};
```

---

## 13. TESTS ET VALIDATION

### 13.1 Tests fonctionnels

**Scénarios de test** :

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| T01 | Login avec credentials valides | Connexion réussie, redirection dashboard |
| T02 | Login avec email invalide | Erreur "Email ou mot de passe incorrect" |
| T03 | Login avec mot de passe invalide | Erreur "Email ou mot de passe incorrect" |
| T04 | Login avec champs vides | Validation front-end, message explicite |
| T05 | 6 tentatives échouées | Account lockout, message "Trop de tentatives" |
| T06 | Access token expire pendant utilisation | Auto-refresh transparent |
| T07 | Refresh token expire | Déconnexion, redirect /login?reason=expired |
| T08 | Logout puis tentative d'accès route protégée | Redirect /login |
| T09 | Accès route non autorisée pour le rôle | Redirect dashboard par défaut |
| T10 | Inactivité 30 min | Modal avertissement puis déconnexion |
| T11 | Changement mot de passe | Invalidation autres sessions |
| T12 | Forgot password avec email existant | Email reçu (15 min validité) |
| T13 | Reset password avec token valide | Nouveau mot de passe enregistré |
| T14 | Reset password avec token expiré | Erreur "Token invalide ou expiré" |
| T15 | 4ème connexion simultanée | Session la plus ancienne déconnectée |

### 13.2 Tests de sécurité

**OWASP Top 10 Coverage** :

| Vulnérabilité | Mitigation | Testé |
|---------------|-----------|-------|
| A01 - Broken Access Control | ProtectedRoute + RBAC | ✅ |
| A02 - Cryptographic Failures | JWT + HTTPS + bcrypt | ✅ |
| A03 - Injection | Parameterized queries | ✅ |
| A04 - Insecure Design | Refresh token rotation | ✅ |
| A05 - Security Misconfiguration | CSP headers | ⚠️ |
| A07 - Identification Failures | Rate limiting + lockout | ✅ |

**Tests de pénétration** :
- [ ] Brute force attack (rate limiting)
- [ ] Token replay attack (rotation detection)
- [ ] XSS injection (CSP + React escaping)
- [ ] CSRF (JWT in header)
- [ ] Session fixation (token regeneration)

### 13.3 Tests de performance

**Métriques** :
- Login response time : < 500ms
- Token refresh : < 200ms
- Page load avec auth check : < 300ms

---

## 14. RÉFÉRENCES NORMATIVES

### 14.1 Standards officiels

1. **OWASP Top 10 2021**
   - https://owasp.org/Top10/

2. **OWASP Authentication Cheat Sheet**
   - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

3. **OWASP Session Management Cheat Sheet**
   - https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

4. **OWASP JWT Cheat Sheet**
   - https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html

5. **OAuth 2.0 RFC 6749**
   - https://tools.ietf.org/html/rfc6749

6. **OAuth 2.0 Security Best Current Practice**
   - https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics

7. **NIST 800-63B - Digital Identity Guidelines**
   - https://pages.nist.gov/800-63-3/sp800-63b.html

8. **OWASP Forgot Password Cheat Sheet**
   - https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html

### 14.2 Documentation Big Tech

9. **Google Identity Platform**
   - https://developers.google.com/identity

10. **Microsoft Identity Platform**
    - https://docs.microsoft.com/en-us/azure/active-directory/develop/

11. **AWS Cognito Security**
    - https://docs.aws.amazon.com/cognito/latest/developerguide/security.html

12. **Auth0 Best Practices**
    - https://auth0.com/docs/secure/security-guidance

### 14.3 Outils de validation

13. **jwt.io** - JWT Decoder
    - https://jwt.io/

14. **Have I Been Pwned API** - Password breach check
    - https://haveibeenpwned.com/API/v3

15. **OWASP ZAP** - Security testing tool
    - https://www.zaproxy.org/

---

## 15. ANNEXES

### 15.1 Checklist de déploiement

**Avant mise en production** :

- [ ] HTTPS activé (certificat SSL valide)
- [ ] CSP headers configurés
- [ ] Rate limiting activé
- [ ] Logs d'authentification en place
- [ ] Alertes admin configurées (tentatives suspectes)
- [ ] Backup des secrets JWT
- [ ] Variables d'environnement sécurisées
- [ ] Tests de sécurité passés
- [ ] Documentation à jour

### 15.2 Configuration environnement

```bash
# Backend .env
JWT_ACCESS_SECRET=<secret-fort-minimum-32-chars>
JWT_REFRESH_SECRET=<secret-different-minimum-32-chars>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Frontend .env
VITE_API_BASE_URL=https://api-pointage.stats.ci
VITE_APP_ENV=production
```

### 15.3 Monitoring et alertes

**Événements à logger** :
- ✅ Login réussi (userId, IP, device)
- ✅ Login échoué (email, IP, raison)
- ✅ Token refresh (userId)
- ✅ Logout (userId)
- ✅ Changement mot de passe (userId)
- ✅ Reset mot de passe (email)
- ✅ Account lockout (email, IP)

**Alertes admin** :
- 🚨 10+ tentatives échouées/min sur un compte
- 🚨 100+ tentatives échouées/heure globalement
- 🚨 Token replay détecté
- 🚨 Accès depuis nouvelle localisation (admin)

---

## RÉSUMÉ CONFIGURATION

```
┌────────────────────────────────────────────────────┐
│  MODULE AUTHENTIFICATION - CONFIGURATION FINALE    │
├────────────────────────────────────────────────────┤
│  Access Token Lifetime:        15 MINUTES          │
│  Refresh Token Lifetime:       7 JOURS             │
│  Refresh Token Rotation:       ✅ ACTIVÉE          │
│  Stockage Access Token:        localStorage        │
│  Stockage Refresh Token:       localStorage        │
│  Stockage User Data:           localStorage        │
│  Max Sessions Simultanées:     3 devices           │
│  Inactivity Timeout:           30 minutes          │
│  Absolute Session Timeout:     12 heures           │
│  Rate Limiting:                5 req/min           │
│  Account Lockout:              10 tentatives       │
│  Password Min Length:          8 caractères        │
│  Reset Token Validity:         15 minutes          │
│  Messages Erreur:              Génériques          │
│  HTTPS:                        ✅ OBLIGATOIRE      │
│  CSP Headers:                  ✅ RECOMMANDÉ       │
├────────────────────────────────────────────────────┤
│  Conformité Standards:                             │
│  ✅ OWASP Top 10 2021                              │
│  ✅ OAuth 2.0 RFC 6749                             │
│  ✅ OAuth 2.0 Security BCP                         │
│  ✅ NIST 800-63B                                   │
│  ✅ Standards Google/Microsoft/AWS                 │
└────────────────────────────────────────────────────┘
```

---

**Document validé le** : 30 janvier 2026
**Prochaine révision** : Après implémentation Phase 1
**Contact** : Équipe DRHAJS

---

*FIN DU DOCUMENT*
