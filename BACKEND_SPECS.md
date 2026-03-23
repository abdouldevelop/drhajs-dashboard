# Spécifications Backend - Modifications Requises

Ce document décrit les modifications à apporter au backend pour assurer la compatibilité avec les changements effectués sur le frontend.

## 1. Compte DG - Exclusion des agents en mission/représentation des absents

### Modification requise
Le calcul des absents ne doit PAS inclure les agents qui sont en mission ou en représentation.

### API concernées
- `GET /api/dg/stats/globales`
- `GET /api/dg/stats/par-direction`
- `GET /api/dg/absents/:date`

### Logique attendue
```
absents = total_agents - presents - en_mission - en_representation
```

### Champs de réponse attendus
```json
{
  "total_agents": 345,
  "presents": 5,
  "absents": 337,      // Ne doit pas inclure les agents en mission/représentation
  "en_mission": 3,
  "en_representation": 0,
  "retards": 2,
  "taux_presence": 1.4
}
```

---

## 2. Compte DG/Directeur - Jours Exceptionnels

### Modification requise
Les Directeurs doivent pouvoir créer des jours exceptionnels pour leur direction uniquement.

### Nouvelle API pour Directeur
- `POST /api/directeur/jours-exceptionnels`

### Body attendu
```json
{
  "date": "2026-02-15",
  "motif": "Inventaire annuel"
}
```

Le backend doit automatiquement associer la direction_id du directeur connecté.

---

## 3. Compte RH - Justificatifs

### Modification requise
L'API justificatifs doit retourner le nom complet de l'agent (pas juste le matricule).
Le frontend gère maintenant plusieurs formats de nom possibles (`agent_nom`, `nom_agent`, `agent.nom + agent.prenom`).

### API concernée
- `GET /api/rh/justificatifs`

### Champs requis dans la réponse (IMPORTANT)
```json
{
  "id": 1,
  "agent_nom": "KOUASSI Jean",      // OBLIGATOIRE: Nom complet de l'agent (format préféré)
  "matricule_agent": "MAT001",      // OBLIGATOIRE: Matricule de l'agent
  "type": "absence",
  "date_debut": "2026-02-10",
  "date_fin": "2026-02-10",
  "motif_libelle": "Maladie",
  "soumis_par_nom": "DIALLO Ahmed",
  "statut": "valide",               // Valeurs: "en_attente", "valide", "rejete"
  "document_path": "/uploads/justificatifs/doc.pdf",
  "document_nom": "certificat_medical.pdf"
}
```

### Formats de nom acceptés par le frontend (par ordre de priorité)
1. `agent_nom` - Format préféré: "NOM Prénom"
2. `nom_agent` - Alternative: "NOM Prénom"
3. `agent.nom` + `agent.prenom` - Objet agent imbriqué
4. `nom` + `prenom` - Champs séparés

### Paramètre de filtre optionnel
- `statut` (optionnel) - Si non fourni, retourner TOUS les justificatifs (changement: avant c'était "en_attente" par défaut)

### Note importante
Le RH valide les justificatifs, donc le filtre "en attente de justification" a été supprimé.
L'affichage par défaut montre maintenant TOUS les justificatifs.

---

## 4. Compte RH - Missions

### Modification requise
L'API missions doit retourner les dates formatées correctement (ISO 8601).

### API concernée
- `GET /api/rh/missions`

### Champs requis
```json
{
  "id": 1,
  "nom_agent": "KOUASSI Jean",
  "matricule": "MAT001",
  "objet": "Formation",
  "lieu": "Abidjan",
  "date_debut": "2026-02-10T08:00:00",    // Format ISO avec heure
  "date_fin": "2026-02-12T18:00:00"       // Format ISO avec heure
}
```

---

## 5. Compte Secrétaire - Détail Agent

### API concernée
- `GET /api/secretaire/agent/:matricule`

### Réponse attendue
```json
{
  "agent": {
    "matricule": "MAT001",
    "nom": "KOUASSI",
    "prenom": "Jean",
    "jours_travailles": 15,
    "absences": 2,
    "retards": 1,
    "missions": 1
  },
  "pointages": [
    {
      "date": "2026-02-10",
      "heure_arrivee": "08:15",
      "heure_depart": "17:30",
      "statut": "present"
    }
  ]
}
```

---

## 6. Admin - Rôles et Permissions

### API concernées
- `GET /api/permissions/roles`
- `GET /api/permissions/roles/:id`

### Champs requis dans la réponse des rôles
```json
{
  "id": 1,
  "nom": "admin",           // Champ requis (pas null/undefined)
  "name": "Administrateur", // Alias pour compatibilité
  "permissions": [
    {
      "id": 1,
      "nom": "view_dashboard",
      "name": "Voir le tableau de bord",
      "description": "Permet de voir le tableau de bord",
      "categorie": "Dashboard"
    }
  ]
}
```

**Important**: Le champ `nom` ou `name` ne doit JAMAIS être null/undefined.

---

## 7. Admin - Jours Exceptionnels avec Directions

### API concernée
- `GET /api/parametrage/jours-exceptionnels`

### Champs requis
```json
{
  "id": 1,
  "date": "2026-02-15",
  "motif": "Inventaire",
  "direction_id": 5,
  "direction_nom": "Direction des Ressources Humaines"  // Nom de la direction si spécifiée
}
```

### API pour liste des directions
- `GET /api/admin/directions` - Doit être accessible pour le formulaire de création

---

## 8. Compte DG - Synchronisation de date

### Note
La synchronisation de date entre les pages DG est gérée côté frontend via un contexte React.
Aucune modification backend n'est requise pour cette fonctionnalité.

---

## 9. Format des dates

### Standard requis
Toutes les dates doivent être au format ISO 8601:
- Date seule: `YYYY-MM-DD` (ex: "2026-02-10")
- Date avec heure: `YYYY-MM-DDTHH:MM:SS` (ex: "2026-02-10T08:30:00")

### Heures de pointage
Format `HH:MM` (ex: "08:30") ou `HH:MM:SS` (ex: "08:30:00")

---

## 10. Gestion des erreurs

### Format standard des erreurs
```json
{
  "message": "Description de l'erreur",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Codes HTTP
- 200: Succès
- 201: Créé
- 400: Requête invalide
- 401: Non authentifié
- 403: Non autorisé
- 404: Non trouvé
- 500: Erreur serveur

---

## Résumé des tâches Backend

| Priorité | Tâche | Endpoint |
|----------|-------|----------|
| Haute | Exclure missions/représentations des absents | `/api/dg/stats/*` |
| Haute | Ajouter nom_agent aux justificatifs | `/api/rh/justificatifs` |
| Moyenne | API jours exceptionnels pour directeur | `/api/directeur/jours-exceptionnels` |
| Moyenne | Détail agent secrétaire complet | `/api/secretaire/agent/:matricule` |
| Basse | Vérifier champs non-null pour rôles | `/api/permissions/roles` |
| Basse | Ajouter direction_nom aux jours exceptionnels | `/api/parametrage/jours-exceptionnels` |
