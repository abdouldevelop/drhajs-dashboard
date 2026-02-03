# DRHAJS Dashboard

Dashboard de gestion du personnel et de pointage pour la Direction des Ressources Humaines.

## Description

Application web moderne développée avec React et Vite permettant la gestion complète du personnel avec un système de rôles multiples et des fonctionnalités de suivi en temps réel.

## Fonctionnalités principales

### Système multi-rôles
- **Admin** : Gestion complète du système (utilisateurs, paramètres, logs)
- **DG (Direction Générale)** : Vue d'ensemble par direction
- **Directeur** : Gestion du personnel de sa direction
- **RH** : Gestion globale des ressources humaines
- **Secrétaire** : Gestion administrative du personnel
- **Vigile** : Interface de pointage simplifiée

### Modules disponibles

#### Module Admin
- Gestion des utilisateurs et rôles
- Configuration des directions et sites
- Gestion des tablettes de pointage
- Paramétrage du système
- Gestion des jours fériés et motifs d'absence
- Consultation des logs système
- Statistiques globales

#### Module DG
- Vue d'ensemble par direction
- Statistiques consolidées
- Suivi des présences

#### Module Directeur
- Liste des agents de la direction
- Suivi des absences et retards
- Validation des justificatifs
- Gestion des missions
- Détails par agent

#### Module RH
- Gestion complète des agents
- Suivi des pointages
- Gestion des absences et retards
- Validation des justificatifs et missions
- Génération de rapports
- Statistiques détaillées
- Liste des agents en cours de travail

#### Module Secrétaire
- Consultation des agents
- Suivi des absences et retards
- Gestion des justificatifs et missions
- Vue par agent

#### Module Vigile
- Interface de pointage simplifiée
- Enregistrement des entrées/sorties

## Technologies utilisées

- **Frontend** : React 19.2.0
- **Build Tool** : Vite 7.2.4
- **Routing** : React Router DOM 7.12.0
- **Styling** : Tailwind CSS 4.1.18
- **PDF Generation** : jsPDF + jsPDF-AutoTable
- **Linting** : ESLint 9.39.1

## Installation

### Prérequis
- Node.js (version 16 ou supérieure)
- npm ou yarn

### Étapes d'installation

1. Cloner le dépôt
```bash
git clone https://github.com/abdouldevelop/drhajs-dashboard.git
cd drhajs-dashboard
```

2. Installer les dépendances
```bash
npm install
```

3. Lancer le serveur de développement
```bash
npm run dev
```

4. Accéder à l'application
```
http://localhost:5173
```

## Scripts disponibles

- `npm run dev` : Lance le serveur de développement
- `npm run build` : Compile l'application pour la production
- `npm run preview` : Prévisualise la version de production
- `npm run lint` : Vérifie le code avec ESLint

## Structure du projet

```
drhajs-dashboard/
├── public/              # Fichiers statiques
├── src/
│   ├── assets/         # Images et ressources
│   ├── components/     # Composants réutilisables
│   │   ├── common/    # Composants communs
│   │   └── ...
│   ├── contexts/       # Contextes React (Auth, etc.)
│   ├── pages/          # Pages de l'application
│   │   ├── admin/     # Pages du module Admin
│   │   ├── auth/      # Authentification
│   │   ├── dg/        # Pages du module DG
│   │   ├── directeur/ # Pages du module Directeur
│   │   ├── rh/        # Pages du module RH
│   │   ├── secretaire/# Pages du module Secrétaire
│   │   └── vigile/    # Pages du module Vigile
│   ├── routes/         # Configuration du routing
│   ├── services/       # Services (API, auth, storage)
│   ├── utils/          # Utilitaires et helpers
│   └── main.jsx        # Point d'entrée
├── specifications/     # Documentation des modules
└── deploiement/        # Guides de déploiement
```

## Documentation

Des documentations détaillées sont disponibles dans le dossier `specifications/` :
- [Authentification](specifications/AUTHENTIFICATION.md)
- [Module Admin](specifications/MODULE_ADMIN.md)
- [Module DG](specifications/MODULE_DG.md)
- [Module Directeur](specifications/MODULE_DIRECTEUR.md)
- [Module RH](specifications/MODULE_RH.md)
- [Module Secrétaire](specifications/MODULE_SECRETAIRE.md)
- [Module Vigile](specifications/MODULE_VIGILE.md)

## Déploiement

Consultez les guides de déploiement dans le dossier `deploiement/` :
1. [Build local](deploiement/1_BUILD_LOCAL.md)
2. [Création dossier serveur](deploiement/2_CREATION_DOSSIER_SERVEUR.md)
3. [Envoi des fichiers SCP](deploiement/3_ENVOI_FICHIERS_SCP.md)
4. [Configuration Apache et SSL](deploiement/4_APACHE_ET_SSL_SERVEUR.md)

## Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## Licence

Ce projet est privé et destiné à un usage interne.

## Auteur

Développé par abdouldevelop

## Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub.
