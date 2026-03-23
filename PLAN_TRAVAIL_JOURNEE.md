# Plan de Travail - Journée de Finalisation DRHAJS Dashboard

**Date** : _______________
**Horaire** : 09h00 - 16h10
**Objectif** : Finalisation et correction des bugs critiques

---

## Session 1 : 09h00 - 13h00 (4 heures)

| # | Heure | Durée | Tâche | Détails | Statut |
|---|-------|-------|-------|---------|--------|
| 1 | 09h00 - 09h30 | 30 min | **Corrections API critiques** | Ajouter `searchAgents()` dans api.js, corriger `getTabletsAlerts` → `getTablettesAlertes` | ✅ |
| 2 | 09h30 - 10h00 | 30 min | **Corrections constants.js - ROUTES** | Ajouter routes Secrétaire : AGENTS, ABSENTS, RETARDS, MISSIONS, AGENT_DETAIL | ✅ |
| 3 | 10h00 - 10h30 | 30 min | **Corrections constants.js - MENU_CONFIG** | Ajouter 5 entrées menu Secrétaire + SOUS_DIRECTIONS/SERVICES Admin | ✅ |
| 4 | 10h30 - 11h00 | 30 min | **Diagnostic Backend - Auth** | Tester avec Postman : POST /auth/login, POST /auth/refresh, GET /auth/me | ✅ |
| 5 | 11h00 - 11h45 | 45 min | **Diagnostic Backend - DG & RH** | Tester stats globales, par direction, agents, pointages | ✅ |
| 6 | 11h45 - 12h30 | 45 min | **Diagnostic Backend - Autres** | Tester endpoints Directeur, Secrétaire, Vigile, Admin | ✅ |
| 7 | 12h30 - 13h00 | 30 min | **Corrections Backend** | Appliquer les corrections prioritaires identifiées | ✅ (Aucune correction nécessaire) |

---

## ☕ Pause : 13h00 - 13h10 (10 minutes)

---

## Session 2 : 13h10 - 16h00 (2h50)

| # | Heure | Durée | Tâche | Détails | Statut |
|---|-------|-------|-------|---------|--------|
| 8 | 13h10 - 13h40 | 30 min | **Tests Frontend - Admin** | Vérifier AdminDashboard + UsersPage fonctionnent | ⬜ |
| 9 | 13h40 - 14h10 | 30 min | **Tests Frontend - DG & RH** | Vérifier affichage données, graphiques, listes agents | ⬜ |
| 10 | 14h10 - 14h40 | 30 min | **Tests Frontend - Secrétaire** | Vérifier menu complet (Agents, Absents, Retards, Missions) | ⬜ |
| 11 | 14h40 - 15h10 | 30 min | **Tests Frontend - Directeur & Vigile** | Vérifier navigation et affichage données | ⬜ |
| 12 | 15h10 - 15h40 | 30 min | **Corrections mineures & Debug** | Ajuster le frontend si nécessaire | ⬜ |
| 13 | 15h40 - 16h00 | 20 min | **Tests finaux multi-rôles** | Tester connexion et navigation chaque profil | ⬜ |

---

## ☕ Pause : 16h00 - 16h10 (10 minutes)

---

## Légende

| Symbole | Signification |
|---------|---------------|
| ⬜ | À faire |
| 🔄 | En cours |
| ✅ | Terminé |
| ❌ | Bloqué |
| ⏭️ | Reporté |

---

## Suivi de Progression

### Session 1 (Matin)
```
[✅] [✅] [✅] [✅] [✅] [✅] [✅]
  1    2    3    4    5    6    7
```
**Progression** : 7/7 tâches ✅ COMPLÈTE

### Session 2 (Après-midi)
```
[⬜] [⬜] [⬜] [⬜] [⬜] [⬜]
  8    9   10   11   12   13
```
**Progression** : 0/6 tâches

### Total Journée : 7/13 tâches (54%)

---

## Détail des Corrections à Effectuer

### Tâche 1 : Corrections API (api.js)

**Fichier** : `src/services/api.js`

Ajouter dans `adminApi` :
```javascript
searchAgents: (query) => apiCall(`/api/admin/agents/search?q=${encodeURIComponent(query)}`),
```

**Fichier** : `src/pages/admin/AdminDashboard.jsx`

Corriger ligne ~38 :
```javascript
// Avant
adminApi.getTabletsAlerts()
// Après
adminApi.getTablettesAlertes()
```

---

### Tâche 2 : Routes Secrétaire (constants.js)

**Fichier** : `src/utils/constants.js`

Ajouter dans `ROUTES` :
```javascript
// Secrétaire
SECRETAIRE_AGENTS: '/secretaire/agents',
SECRETAIRE_AGENT_DETAIL: '/secretaire/agent/:matricule',
SECRETAIRE_ABSENTS: '/secretaire/absents',
SECRETAIRE_RETARDS: '/secretaire/retards',
SECRETAIRE_MISSIONS: '/secretaire/missions',
```

---

### Tâche 3 : Menu Secrétaire (constants.js)

**Fichier** : `src/utils/constants.js`

Modifier `MENU_CONFIG.secretaire` :
```javascript
secretaire: [
  { id: 'dashboard', label: 'Tableau de bord', path: '/secretaire', icon: 'LayoutDashboard' },
  { id: 'agents', label: 'Agents', path: '/secretaire/agents', icon: 'Users' },
  { id: 'absents', label: 'Absents', path: '/secretaire/absents', icon: 'UserX' },
  { id: 'retards', label: 'Retards', path: '/secretaire/retards', icon: 'AlarmClock' },
  { id: 'missions', label: 'Missions', path: '/secretaire/missions', icon: 'Briefcase' },
  { id: 'justificatifs', label: 'Justificatifs', path: '/secretaire/justificatifs', icon: 'FileCheck' },
],
```

---

## Checklist Endpoints Backend

### Auth
- [ ] `POST /auth/login`
- [ ] `POST /auth/refresh`
- [ ] `GET /auth/me`

### DG
- [ ] `GET /dg/stats/global?periode=jour`
- [ ] `GET /dg/stats/par-direction?periode=jour`
- [ ] `GET /dg/stats/par-site`

### RH
- [ ] `GET /rh/stats?periode=jour`
- [ ] `GET /rh/agents`
- [ ] `GET /rh/agents/:matricule`
- [ ] `GET /rh/absents`
- [ ] `GET /rh/retards`
- [ ] `GET /rh/missions`
- [ ] `GET /rh/justificatifs`

### Directeur
- [ ] `GET /directeur/stats`
- [ ] `GET /directeur/agents`
- [ ] `GET /directeur/absents`
- [ ] `GET /directeur/retards`
- [ ] `GET /directeur/missions`

### Secrétaire
- [ ] `GET /secretaire/stats`
- [ ] `GET /secretaire/agents`
- [ ] `GET /secretaire/absents`
- [ ] `GET /secretaire/retards`
- [ ] `GET /secretaire/missions`

### Vigile
- [ ] `GET /vigile/mon-site`
- [ ] `GET /vigile/pointages?date=YYYY-MM-DD`

### Admin
- [ ] `GET /admin/users`
- [ ] `GET /admin/agents/search?q=query`
- [ ] `GET /admin/tablettes/alertes`

---

## Notes de la Journée

### Problèmes Rencontrés
```
1.
2.
3.
```

### Solutions Appliquées
```
1.
2.
3.
```

### À Reporter pour Demain
```
1.
2.
3.
```

---

## Priorités si Manque de Temps

| Priorité | Tâche | Raison |
|----------|-------|--------|
| 🔴 1 | Corrections API (Tâche 1) | Erreurs runtime bloquantes |
| 🔴 2 | Routes + Menu Secrétaire (Tâches 2-3) | Navigation cassée |
| 🟠 3 | Diagnostic Backend Auth | Base de tout le système |
| 🟡 4 | Tests Frontend | Validation fonctionnelle |

---

*Fichier créé le 26 janvier 2026 - Mise à jour : 26 janvier 2026*

---

## Historique des Modifications

### 26 janvier 2026
- ✅ Tâche 1 : Ajout `searchAgents()` dans api.js (ligne 206)
- ✅ Tâche 1 : Correction `getTabletsAlerts` → `getTablettesAlertes` dans AdminDashboard.jsx (ligne 38)
- ✅ Tâche 2 : Ajout 5 routes Secrétaire dans constants.js (AGENTS, AGENT_DETAIL, ABSENTS, RETARDS, MISSIONS)
- ✅ Tâche 3 : Modification MENU_CONFIG secretaire : 6 entrées au lieu de 2
- ✅ Bonus : Mise à jour routes/index.jsx pour utiliser les constantes ROUTES
- ✅ Tâche 4 : Diagnostic Backend Auth - API v3.0.0 opérationnelle, tous endpoints listés
- ✅ Tâche 5 : Diagnostic Backend DG & RH - Tous endpoints fonctionnels avec données
- ✅ Tâche 6 : Diagnostic Backend Autres - Directeur, Secrétaire, Vigile, Admin OK
- ✅ Tâche 7 : Aucune correction backend nécessaire - API 100% fonctionnelle
