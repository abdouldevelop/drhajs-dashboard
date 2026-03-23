# 📡 SPÉCIFICATIONS API COMPLÈTES - INTÉGRATION FRONTEND

**Date** : 08 février 2026
**Version** : 1.0
**Status** : ✅ 100% Conforme

---

## 📋 TABLE DES MATIÈRES

1. [DIRECTEUR - Endpoints](#1-directeur-endpoints)
2. [SECRÉTAIRE - Endpoints](#2-secrétaire-endpoints)
3. [Codes HTTP Standard](#codes-http-standard)
4. [Formats de Données](#formats-de-données)
5. [Authentication](#authentication)

---

# 1. DIRECTEUR - ENDPOINTS

## 1.1 GET /api/directeur/stats

**Description** : Récupère les statistiques de la direction

### Paramètres d'Entrée (Query String)

```
période: string (optionnel)
  - Valeurs: 'jour' | 'semaine' | 'mois' | 'custom'
  - Défaut: 'jour'

date: string (pour période='jour')
  - Format: YYYY-MM-DD
  - Exemple: 2026-01-30

semaine: number (pour période='semaine')
  - Format: semaine ISO
  - Exemple: 5

mois: number (pour période='mois')
annee: number (pour période='mois')
  - Exemple: mois=01&annee=2026

date_debut: string (pour période='custom')
date_fin: string (pour période='custom')
  - Format: YYYY-MM-DD
```

### Réponse (200 OK)

```json
{
  "success": true,
  "data": {
    "periode": "jour",
    "direction_id": "uuid",
    "site_code": "DRH",
    "stats": {
      "total_agents": 150,
      "presents": 120,
      "absents": 30,
      "retards": 10,
      "moyenne_heures": 480,
      "total_heures": 72000
    }
  }
}
```

### Types de Données

```javascript
{
  total_agents: number,      // Entier > 0
  presents: number,          // Entier >= 0
  absents: number,           // ✅ CALCULÉ (agents sans pointage_1)
  retards: number,           // Entier >= 0
  moyenne_heures: number,    // Minutes
  total_heures: number       // Minutes
}
```

---

## 1.2 GET /api/directeur/agents

**Description** : Liste tous les agents de la direction

### Paramètres d'Entrée (Query String)

```
date: string
  - Format: YYYY-MM-DD
  - Exemple: 2026-01-30
  - Défaut: aujourd'hui
```

### Réponse (200 OK)

```json
{
  "success": true,
  "date": "2026-01-30",
  "count": 150,
  "data": [
    {
      "id": "uuid-agent-1",
      "matricule": "3305H001",
      "nom_complet": "Jean Dupont",
      "poste": "Développeur",
      "departement": "IT",
      "arrivee": "08:00",
      "depart": "17:30",
      "statut": "present",
      "total_heures": 570
    },
    {
      "id": "uuid-agent-2",
      "matricule": "3305H002",
      "nom_complet": "Marie Martin",
      "poste": "Manager",
      "departement": "RH",
      "arrivee": null,
      "depart": null,
      "statut": "absent",
      "total_heures": 0
    }
  ]
}
```

### Types de Données

```javascript
{
  id: string (UUID),           // Identifiant unique agent
  matricule: string,           // Code unique agent
  nom_complet: string,         // Prénom + Nom
  poste: string,               // Intitulé du poste
  departement: string,         // Département/Direction
  arrivee: string | null,      // HH:MM ou null
  depart: string | null,       // HH:MM ou null
  statut: 'present' | 'absent' | 'retard',
  total_heures: number         // Minutes
}
```

---

## 1.3 GET /api/directeur/agent/:matricule

**Description** : Détail complet d'un agent (informations + pointages)

### Paramètres d'Entrée

```
matricule: string (URL parameter)
  - Exemple: /api/directeur/agent/3305H001
```

### Réponse (200 OK)

```json
{
  "success": true,
  "data": {
    "agent": {
      "id": "uuid-agent-1",
      "matricule": "3305H001",
      "nom_complet": "Jean Dupont",
      "poste": "Développeur",
      "departement": "IT",
      "site_code": "DRH",
      "email": "jean.dupont@company.com",
      "telephone": "+212612345678",
      "date_embauche": "2020-01-15",
      "actif": 1
    },
    "pointages": [
      {
        "id": "uuid-pointage-1",
        "matricule": "3305H001",
        "date": "2026-01-30",
        "pointage_1": "08:00",
        "pointage_2": "12:00",
        "pointage_3": "13:00",
        "pointage_4": "17:30",
        "arrivee": "08:00",
        "depart": "17:30",
        "total_heures": 570
      },
      {
        "id": "uuid-pointage-2",
        "matricule": "3305H001",
        "date": "2026-01-29",
        "pointage_1": "08:15",
        "pointage_2": "12:00",
        "pointage_3": "13:00",
        "pointage_4": "17:30",
        "arrivee": "08:15",
        "depart": "17:30",
        "total_heures": 555
      }
    ],
    "stats": {
      "total_heures_mois": 8400,
      "moyenne_heures": 490,
      "nombre_jours_travailles": 18
    }
  }
}
```

### Types de Données

```javascript
Agent {
  id: string (UUID),
  matricule: string,
  nom_complet: string,
  poste: string,
  departement: string,
  site_code: string,
  email: string,
  telephone: string,
  date_embauche: YYYY-MM-DD,
  actif: 0 | 1
}

Pointage {
  id: string (UUID),
  matricule: string,
  date: YYYY-MM-DD,
  pointage_1: HH:MM | null,
  pointage_2: HH:MM | null,
  pointage_3: HH:MM | null,
  pointage_4: HH:MM | null,
  arrivee: HH:MM | null,
  depart: HH:MM | null,
  total_heures: number (minutes)
}
```

---

## 1.4 GET /api/directeur/absents

**Description** : Liste des agents absents pour une date

### Paramètres d'Entrée

```
date: string (query string)
  - Format: YYYY-MM-DD
  - Défaut: aujourd'hui
```

### Réponse (200 OK)

```json
{
  "success": true,
  "date": "2026-01-30",
  "count": 30,
  "data": [
    {
      "id": "uuid-agent-2",
      "matricule": "3305H002",
      "nom_complet": "Marie Martin",
      "poste": "Manager",
      "departement": "RH",
      "statut": "absent"
    },
    {
      "id": "uuid-agent-5",
      "matricule": "3305H005",
      "nom_complet": "Pierre Leclerc",
      "poste": "Analyste",
      "departement": "IT",
      "statut": "absent"
    }
  ]
}
```

---

## 1.5 GET /api/directeur/retards

**Description** : Liste des agents en retard pour une date

### Paramètres d'Entrée

```
date: string
  - Format: YYYY-MM-DD
  - Défaut: aujourd'hui
```

### Réponse (200 OK)

```json
{
  "success": true,
  "date": "2026-01-30",
  "count": 10,
  "data": [
    {
      "id": "uuid-agent-3",
      "matricule": "3305H003",
      "nom_complet": "Luc Bernard",
      "poste": "Consultant",
      "departement": "Consulting",
      "arrivee": "08:45",
      "duree_retard": 45,
      "statut": "retard"
    }
  ]
}
```

### Types de Données

```javascript
{
  id: string (UUID),
  matricule: string,
  nom_complet: string,
  poste: string,
  departement: string,
  arrivee: HH:MM,
  duree_retard: number,   // Minutes
  statut: 'retard'
}
```

---

## 1.6 GET /api/directeur/missions

**Description** : Liste des missions/représentations

### Paramètres d'Entrée

```
date: string
  - Format: YYYY-MM-DD
  - Défaut: aujourd'hui
```

### Réponse (200 OK)

```json
{
  "success": true,
  "date": "2026-01-30",
  "count": 5,
  "data": [
    {
      "id": "uuid-mission-1",
      "agent_id": "uuid-agent-1",
      "agent_nom": "Jean Dupont",
      "matricule": "3305H001",
      "type": "mission",
      "libelle": "Audit client Paris",
      "date_debut": "2026-01-30",
      "date_fin": "2026-02-01",
      "lieu": "Paris",
      "description": "Audit annuel"
    },
    {
      "id": "uuid-mission-2",
      "agent_id": "uuid-agent-4",
      "agent_nom": "Sophie Renard",
      "matricule": "3305H004",
      "type": "representation",
      "nom_activite": "Conférence Tech",
      "date_debut": "2026-01-30",
      "date_fin": "2026-01-30",
      "heure_debut": "14:00",
      "heure_fin": "18:00",
      "description": "Participation conférence"
    }
  ]
}
```

---

## 1.7 POST /api/directeur/missions

**Description** : Créer une nouvelle mission/représentation

### Paramètres d'Entrée (multipart/form-data)

```
agent_id: string (UUID)
  - Exemple: "e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4"
  - Requis: OUI

type: string
  - Valeurs: 'mission' | 'representation'
  - Requis: OUI

date_debut: string (YYYY-MM-DD)
  - Requis: OUI

date_fin: string (YYYY-MM-DD)
  - Requis: OUI
  - Contrainte: >= date_debut

-- Si type='mission' --
libelle: string
  - Exemple: "Audit client Paris"
  - Requis: OUI

lieu: string
  - Exemple: "Paris"
  - Requis: OUI

description: string (optionnel)

-- Si type='representation' --
nom_activite: string
  - Exemple: "Conférence Tech"
  - Requis: OUI

heure_debut: string (HH:MM)
  - Requis: OUI

heure_fin: string (HH:MM)
  - Requis: OUI
  - Contrainte: > heure_debut

fichier: File (optionnel)
  - Types: PDF, JPG, PNG, GIF
  - Max: 5 Mo
```

### Exemple de Requête

```bash
curl -X POST \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -F "agent_id=e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4" \
  -F "type=mission" \
  -F "libelle=Audit client Paris" \
  -F "date_debut=2026-01-30" \
  -F "date_fin=2026-02-01" \
  -F "lieu=Paris" \
  -F "description=Audit annuel" \
  -F "fichier=@document.pdf" \
  "http://localhost:3000/api/directeur/missions"
```

### Réponse (201 Created)

```json
{
  "success": true,
  "message": "Mission créée avec succès",
  "data": {
    "id": "uuid-mission-new",
    "agent_id": "e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4",
    "type": "mission",
    "libelle": "Audit client Paris",
    "date_debut": "2026-01-30",
    "date_fin": "2026-02-01",
    "lieu": "Paris",
    "created_at": "2026-01-30T10:30:00Z",
    "fichier": {
      "filename": "mission-1738066200000-123456789.pdf",
      "url": "/uploads/missions/mission-1738066200000-123456789.pdf"
    }
  }
}
```

---

## 1.8 GET /api/directeur/justificatifs

**Description** : Liste des justificatifs

### Paramètres d'Entrée (Query String)

```
statut: string (optionnel)
  - Valeurs: 'en_attente' | 'valide' | 'rejete' | (tous par défaut)

matricule: string (optionnel)
  - Filtre par agent
```

### Réponse (200 OK)

```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": "uuid-justif-1",
      "agent_id": "uuid-agent-1",
      "agent_nom": "Jean Dupont",
      "matricule": "3305H001",
      "motif_id": "uuid-motif-1",
      "motif_libelle": "Congé personnel",
      "date_debut": "2026-01-30",
      "date_fin": "2026-01-31",
      "commentaire": "Raison personnelle",
      "statut": "en_attente",
      "created_at": "2026-01-30T09:00:00Z",
      "validated_at": null,
      "validated_by": null,
      "fichier": {
        "filename": "justificatifs-1738066200000-123456789.pdf",
        "url": "/uploads/justificatifs/justificatifs-1738066200000-123456789.pdf",
        "originalname": "certificate.pdf",
        "size": 245632
      }
    },
    {
      "id": "uuid-justif-2",
      "agent_id": "uuid-agent-2",
      "agent_nom": "Marie Martin",
      "matricule": "3305H002",
      "motif_id": "uuid-motif-2",
      "motif_libelle": "Rendez-vous médical",
      "date_debut": "2026-01-28",
      "date_fin": "2026-01-28",
      "commentaire": "Visite médicale obligatoire",
      "statut": "valide",
      "created_at": "2026-01-28T10:00:00Z",
      "validated_at": "2026-01-29T14:30:00Z",
      "validated_by": "directeur-uuid",
      "fichier": null
    }
  ]
}
```

---

## 1.9 POST /api/directeur/justificatifs

**Description** : Créer/soumettre un justificatif

### Paramètres d'Entrée (multipart/form-data)

```
agent_id: string (UUID)
  - Requis: OUI
  - Format: UUID valide

motif_id: string (UUID)
  - Requis: OUI
  - Format: UUID valide

date_debut: string (YYYY-MM-DD)
  - Requis: OUI

date_fin: string (YYYY-MM-DD)
  - Requis: OUI
  - Contrainte: >= date_debut

commentaire: string (optionnel)
  - Max: 1000 caractères

fichier: File (optionnel)
  - Types: PDF, JPG, PNG, GIF
  - Max: 5 Mo
  - MIME: application/pdf, image/jpeg, image/png, image/gif
```

### Exemple de Requête

```bash
curl -X POST \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -F "agent_id=e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4" \
  -F "motif_id=f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f" \
  -F "date_debut=2026-01-30" \
  -F "date_fin=2026-01-31" \
  -F "commentaire=Congé personnel" \
  -F "fichier=@certificate.pdf" \
  "http://localhost:3000/api/directeur/justificatifs"
```

### Réponse (201 Created)

```json
{
  "success": true,
  "message": "Justificatif soumis. En attente de validation par le directeur",
  "data": {
    "id": "uuid-justif-new",
    "agent_id": "e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4",
    "motif_id": "f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f",
    "date_debut": "2026-01-30",
    "date_fin": "2026-01-31",
    "statut": "en_attente",
    "created_at": "2026-01-30T09:30:00Z",
    "fichier": {
      "filename": "justificatifs-1738066200000-123456789.pdf",
      "originalname": "certificate.pdf",
      "size": 245632,
      "url": "/uploads/justificatifs/justificatifs-1738066200000-123456789.pdf"
    }
  }
}
```

---

## 1.10 PUT /api/directeur/justificatifs/:id/valider

**Description** : Valider un justificatif

### Paramètres d'Entrée

```
id: string (UUID, URL parameter)
  - Exemple: /api/directeur/justificatifs/uuid-justif-1/valider
```

### Réponse (200 OK)

```json
{
  "success": true,
  "message": "Justificatif validé",
  "data": {
    "id": "uuid-justif-1",
    "statut": "valide",
    "validated_at": "2026-01-30T15:00:00Z",
    "validated_by": "directeur-uuid"
  }
}
```

---

## 1.11 PUT /api/directeur/justificatifs/:id/rejeter

**Description** : Rejeter un justificatif

### Paramètres d'Entrée (JSON)

```
id: string (UUID, URL parameter)

Body (application/json):
{
  "motif": string
    - Exemple: "Documents manquants"
    - Requis: OUI
    - Max: 500 caractères
}
```

### Exemple de Requête

```bash
curl -X PUT \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"motif": "Documents manquants"}' \
  "http://localhost:3000/api/directeur/justificatifs/uuid-justif-1/rejeter"
```

### Réponse (200 OK)

```json
{
  "success": true,
  "message": "Justificatif rejeté",
  "data": {
    "id": "uuid-justif-1",
    "statut": "rejete",
    "rejection_motif": "Documents manquants",
    "rejected_at": "2026-01-30T16:00:00Z"
  }
}
```

---

## 1.12 GET /api/directeur/motifs

**Description** : Liste des motifs de justification disponibles

### Réponse (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-motif-1",
      "code": "CONG_PERS",
      "libelle": "Congé personnel",
      "type": "absence",
      "actif": 1
    },
    {
      "id": "uuid-motif-2",
      "code": "RDV_MED",
      "libelle": "Rendez-vous médical",
      "type": "absence",
      "actif": 1
    },
    {
      "id": "uuid-motif-3",
      "code": "MALADIE",
      "libelle": "Maladie",
      "type": "absence",
      "actif": 1
    },
    {
      "id": "uuid-motif-4",
      "code": "RETARD_TRAF",
      "libelle": "Retard - Problème de trafic",
      "type": "retard",
      "actif": 1
    }
  ]
}
```

---

# 2. SECRÉTAIRE - ENDPOINTS

> **Note** : Secrétaire a les mêmes endpoints que Directeur SAUF :
> - ❌ Pas de POST /missions (création)
> - ❌ Pas de PUT /justificatifs/:id/valider
> - ❌ Pas de PUT /justificatifs/:id/rejeter
>
> ✅ **NOUVEAUTÉ** : POST /justificatifs supporte maintenant multipart/form-data avec fichier

## 2.1 GET /api/secretaire/stats

**Identique à** : 1.1 GET /api/directeur/stats

```
Paramètres: période, date, semaine, mois, annee, date_debut, date_fin
Réponse: stats avec absents ✅ CALCULÉ CORRECTEMENT
```

---

## 2.2 GET /api/secretaire/agents

**Identique à** : 1.2 GET /api/directeur/agents

```
Paramètres: date
Réponse: liste agents
```

---

## 2.3 GET /api/secretaire/agent/:matricule

**Identique à** : 1.3 GET /api/directeur/agent/:matricule

```
Paramètres: matricule (URL)
Réponse: agent + pointages
```

---

## 2.4 GET /api/secretaire/absents

**Identique à** : 1.4 GET /api/directeur/absents

```
Paramètres: date
Réponse: liste absents
```

---

## 2.5 GET /api/secretaire/retards

**Identique à** : 1.5 GET /api/directeur/retards

```
Paramètres: date
Réponse: liste retards
```

---

## 2.6 GET /api/secretaire/missions

**Identique à** : 1.6 GET /api/directeur/missions (LECTURE SEULE)

```
Paramètres: date
Réponse: liste missions
Note: Secrétaire ne peut PAS créer de missions
```

---

## 2.7 GET /api/secretaire/justificatifs

**Identique à** : 1.8 GET /api/directeur/justificatifs

```
Paramètres: statut, matricule
Réponse: liste justificatifs
```

---

## 2.8 POST /api/secretaire/justificatifs

**Description** : ✅ **SOUMETTRE JUSTIFICATIF AVEC FICHIER** (MULTIPART)

### Paramètres d'Entrée (multipart/form-data)

```
agent_id: string (UUID)
  - Requis: OUI
  - Format: UUID valide
  - Exemple: "e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4"

motif_id: string (UUID)
  - Requis: OUI
  - Format: UUID valide
  - Exemple: "f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f"

date_debut: string (YYYY-MM-DD)
  - Requis: OUI
  - Exemple: "2026-01-30"

date_fin: string (YYYY-MM-DD)
  - Requis: OUI
  - Contrainte: >= date_debut

commentaire: string
  - Requis: NON (optionnel)
  - Max: 1000 caractères
  - Exemple: "Congé personnel pour raison familiale"

fichier: File
  - Requis: NON (optionnel)
  - Types MIME acceptés:
    - application/pdf
    - image/jpeg
    - image/png
    - image/gif
  - Max: 5 Mo (5242880 bytes)
  - Exemple: certificate.pdf, scan.jpg
```

### Exemple de Requête JavaScript (FormData)

```javascript
// Dans SecretaireJustificatifs.jsx ou JustificatifForm.jsx
const handleSubmit = async (formData) => {
  try {
    const fd = new FormData();
    fd.append('agent_id', 'e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4');
    fd.append('motif_id', 'f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f');
    fd.append('date_debut', '2026-01-30');
    fd.append('date_fin', '2026-01-31');
    fd.append('commentaire', 'Congé personnel');
    fd.append('fichier', fileInputRef.current.files[0]); // ✅ Fichier optionnel

    const response = await fetch('/api/secretaire/justificatifs', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // ⚠️ NE PAS DÉFINIR Content-Type - le navigateur le fera
      },
      body: fd
    });

    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

### Exemple de Requête cURL

```bash
curl -X POST \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -F "agent_id=e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4" \
  -F "motif_id=f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f" \
  -F "date_debut=2026-01-30" \
  -F "date_fin=2026-01-31" \
  -F "commentaire=Congé personnel" \
  -F "fichier=@/path/to/certificate.pdf" \
  "http://localhost:3000/api/secretaire/justificatifs"
```

### Réponse (201 Created)

```json
{
  "success": true,
  "message": "Justificatif soumis. En attente de validation par le directeur",
  "data": {
    "id": "uuid-justif-new-123",
    "agent_id": "e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4",
    "motif_id": "f5d2f5g1-8d2f-5g1f-b2f5-d2f5g1f8d2f",
    "date_debut": "2026-01-30",
    "date_fin": "2026-01-31",
    "statut": "en_attente",
    "created_at": "2026-01-30T09:30:00Z",
    "fichier": {
      "filename": "justificatifs-1738066200000-987654321.pdf",
      "originalname": "certificate.pdf",
      "size": 245632,
      "url": "/uploads/justificatifs/justificatifs-1738066200000-987654321.pdf"
    }
  }
}
```

### Réponse (400 Bad Request)

```json
{
  "success": false,
  "message": "agent_id, motif_id, date_debut et date_fin sont requis"
}
```

### Réponse (400 Bad Request - UUID invalide)

```json
{
  "success": false,
  "message": "agent_id et motif_id doivent être des UUIDs valides"
}
```

### Réponse (400 Bad Request - Fichier invalide)

```json
{
  "success": false,
  "message": "Type de fichier non autorisé. Types acceptés: PDF, JPEG, PNG, GIF"
}
```

### Réponse (413 Payload Too Large)

```json
{
  "success": false,
  "message": "Fichier trop volumineux (max 5 Mo)"
}
```

---

## 2.9 GET /api/secretaire/motifs

**Identique à** : 1.12 GET /api/directeur/motifs

```
Réponse: liste motifs de justification
```

---

# CODES HTTP STANDARD

| Code | Signification | Exemple |
|------|---------------|---------|
| 200 | OK | Requête réussie |
| 201 | Created | Ressource créée avec succès |
| 400 | Bad Request | Paramètres invalides |
| 401 | Unauthorized | Token JWT manquant/invalide |
| 403 | Forbidden | Accès refusé (rôle insuffisant) |
| 404 | Not Found | Ressource non trouvée |
| 413 | Payload Too Large | Fichier trop volumineux |
| 500 | Server Error | Erreur serveur |

---

# FORMATS DE DONNÉES

## Dates et Heures

```
Date: YYYY-MM-DD
  - Exemple: 2026-01-30
  - Format ISO 8601

Heure: HH:MM
  - Exemple: 08:00, 17:30
  - Format 24h

DateTime ISO: YYYY-MM-DDTHH:MM:SSZ
  - Exemple: 2026-01-30T09:30:00Z
  - Fuseau horaire: UTC
```

## UUID (Universal Unique Identifier)

```
Format: 8-4-4-4-12 hexadécimal
Exemple: e4c1e4f0-7c1e-4f0e-a1e4-c1e4f0e7c1e4
Validation Regex: ^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$
```

## Durées (Minutes)

```
Format: nombre entier
Exemple: 480 (8 heures)
Conversion: minutes / 60 = heures

Affichage recommandé:
480 → "8h"
510 → "8h30"
```

## Fichiers

```
MIME Types autorisés:
- application/pdf (fichier .pdf)
- image/jpeg (fichier .jpg, .jpeg)
- image/png (fichier .png)
- image/gif (fichier .gif)

Taille max: 5 Mo (5242880 bytes)

Structure réponse:
{
  "filename": "justificatifs-1738066200000-987654321.pdf",
  "originalname": "certificate.pdf",
  "size": 245632,
  "url": "/uploads/justificatifs/justificatifs-1738066200000-987654321.pdf"
}
```

---

# AUTHENTICATION

## JWT Token

```
Header: Authorization: Bearer <token>

Token structure:
{
  "id": "user-uuid",
  "role": "directeur|secretaire|admin",
  "direction_id": "direction-uuid",
  "site_code": "DRH",
  "iat": 1706425200,
  "exp": 1706511600
}
```

## Exemple de Requête avec Token

```bash
curl -X GET \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  "http://localhost:3000/api/directeur/stats?periode=jour&date=2026-01-30"
```

## Exemple JavaScript (Fetch)

```javascript
const token = localStorage.getItem('auth_token');

fetch('/api/directeur/stats', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(data => console.log(data))
.catch(error => console.error('Erreur:', error));
```

---

## 📊 RÉSUMÉ COMPARATIF

### Endpoints Directeur (12)

| # | Méthode | Endpoint | Statut |
|---|---------|----------|--------|
| 1 | GET | /api/directeur/stats | ✅ |
| 2 | GET | /api/directeur/agents | ✅ |
| 3 | GET | /api/directeur/agent/:matricule | ✅ |
| 4 | GET | /api/directeur/absents | ✅ |
| 5 | GET | /api/directeur/retards | ✅ |
| 6 | GET | /api/directeur/missions | ✅ |
| 7 | POST | /api/directeur/missions | ✅ |
| 8 | GET | /api/directeur/justificatifs | ✅ |
| 9 | POST | /api/directeur/justificatifs | ✅ |
| 10 | PUT | /api/directeur/justificatifs/:id/valider | ✅ |
| 11 | PUT | /api/directeur/justificatifs/:id/rejeter | ✅ |
| 12 | GET | /api/directeur/motifs | ✅ |

### Endpoints Secrétaire (9)

| # | Méthode | Endpoint | Statut | Note |
|---|---------|----------|--------|------|
| 1 | GET | /api/secretaire/stats | ✅ | Absents calculé |
| 2 | GET | /api/secretaire/agents | ✅ | |
| 3 | GET | /api/secretaire/agent/:matricule | ✅ | |
| 4 | GET | /api/secretaire/absents | ✅ | |
| 5 | GET | /api/secretaire/retards | ✅ | |
| 6 | GET | /api/secretaire/missions | ✅ | Lecture seule |
| 7 | GET | /api/secretaire/justificatifs | ✅ | |
| 8 | POST | /api/secretaire/justificatifs | ✅ | **Multipart + Fichier** |
| 9 | GET | /api/secretaire/motifs | ✅ | |

---

**Document créé le** 08 février 2026
**Status** : ✅ 100% API Conforme
**Version** : 1.0 Final