# Guide de Débogage - Statistiques RH

## ✅ Améliorations apportées

J'ai amélioré le tableau de bord RH avec:
1. **Mode Debug** - Bouton 🐛 pour voir les réponses API brutes
2. **Logs détaillés** - Messages colorés avec emojis dans la console
3. **Messages d'erreur améliorés** - Explications claires et solutions
4. **Extraction de données améliorée** - Gère plus de formats de réponse API

## 🐛 Comment utiliser le Mode Debug

### Étape 1: Activer le mode Debug

1. Ouvrez votre navigateur et allez sur le tableau de bord RH
2. Cliquez sur le bouton **🐛 Debug** en haut à droite
3. Un panneau noir s'affichera avec les réponses API brutes

### Étape 2: Analyser les réponses

Le panneau de debug affiche 4 sections:

#### 📊 Stats API Response
C'est la réponse de l'API pour les statistiques globales.

**Format attendu:**
```json
{
  "stats": {
    "total_agents": 150,
    "presents": 120,
    "absents": 30,
    "retards": 15,
    "en_mission": 10
  }
}
```

OU directement:
```json
{
  "total_agents": 150,
  "presents": 120,
  "absents": 30,
  "retards": 15,
  "en_mission": 10
}
```

#### 🏢 Directions API Response
Liste des statistiques par direction.

**Format attendu:**
```json
[
  {
    "direction_id": 1,
    "direction_nom": "Direction A",
    "total_agents": 50,
    "presents": 40,
    "absents": 10
  }
]
```

#### 👥 Agents API Response
Liste des agents (premiers 2 affichés).

**Format attendu:**
```json
[
  {
    "matricule": "A001",
    "nom_complet": "Dupont Jean",
    "arrivee": "08:00",
    "status": "present"
  }
]
```

#### ✅ Stats extraites
Ce sont les statistiques après extraction/transformation.

### Étape 3: Identifier le problème

#### Cas 1: "null" partout
**Problème:** L'API ne répond pas ou retourne null

**Solutions:**
1. Vérifiez que l'API backend est démarrée
2. Vérifiez l'URL de l'API dans `src/utils/constants.js`:
   ```javascript
   export const API_BASE_URL = 'https://api-pointage.stats.ci';
   ```
3. Testez l'API directement avec curl:
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN" \
        https://api-pointage.stats.ci/api/rh/stats/globales?date=2026-01-30
   ```

#### Cas 2: Données présentes mais "Stats extraites: null"
**Problème:** Le format de réponse n'est pas celui attendu

**Solution:** Copiez les données (bouton 📋 Copier) et envoyez-les moi. Je pourrai adapter la fonction `extractData()` pour gérer ce format.

#### Cas 3: "total_agents": 0
**Problème:** L'API retourne des données mais la base est vide

**Solutions:**
1. Vérifiez qu'il y a des agents dans la table `agents`
2. Vérifiez qu'il y a des pointages pour la date sélectionnée
3. Vérifiez que l'API backend calcule correctement les stats

## 📋 Consulter les logs de la console

### Ouvrir la console du navigateur
- **Chrome/Edge:** Appuyez sur `F12` ou `Ctrl+Shift+I`
- **Firefox:** Appuyez sur `F12` ou `Ctrl+Shift+K`

### Interpréter les logs

Les logs sont maintenant colorés avec des emojis:

```
📊 Stats response (raw): {...}          // Réponse brute de l'API
🔍 extractData called with: {...}       // Appel de la fonction d'extraction
✅ Extracted stats: {...}               // Stats extraites avec succès
⚠️ Aucune statistique extraite          // Erreur d'extraction
❌ Error getGlobalStats: {...}          // Erreur API
```

### Logs importants à vérifier

1. **📊 Stats response (raw):**
   - Si c'est `null` → L'API ne répond pas
   - Si c'est `{}` → L'API répond mais sans données
   - Si les données sont présentes → Le problème est dans l'extraction

2. **✅ Extracted stats:**
   - Si c'est `null` → La fonction extractData ne reconnaît pas le format
   - Si `total_agents: 0` → Les données sont extraites mais la base est vide
   - Si les valeurs sont correctes → Tout fonctionne!

## 🔧 Tester l'API manuellement

### Avec curl (ligne de commande)

```bash
# 1. Connectez-vous d'abord pour obtenir un token
curl -X POST https://api-pointage.stats.ci/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"votre@email.com","password":"votre_password"}'

# 2. Utilisez le token reçu pour tester les stats
curl -H "Authorization: Bearer VOTRE_TOKEN" \
     "https://api-pointage.stats.ci/api/rh/stats/globales?date=2026-01-30"
```

### Avec Postman ou Insomnia

1. **Créer une requête GET:**
   - URL: `https://api-pointage.stats.ci/api/rh/stats/globales?date=2026-01-30`
   - Header: `Authorization: Bearer VOTRE_TOKEN`

2. **Vérifier la réponse:**
   - Status: devrait être 200
   - Body: devrait contenir les statistiques

## 📸 Partager les informations de debug

Si le problème persiste, partagez ces informations:

1. **Screenshot du mode Debug** (panneau noir avec les réponses API)
2. **Copie des logs de la console** (texte complet)
3. **Réponse de l'API** (utilisez le bouton 📋 Copier dans le mode debug)

## 🎯 Formats de réponse API supportés

La fonction `extractData()` supporte maintenant ces formats:

### Pour les statistiques (objet):
```json
// Format 1: avec wrapper "stats"
{ "stats": { "total_agents": 150, ... } }

// Format 2: avec wrapper "data"
{ "data": { "total_agents": 150, ... } }

// Format 3: direct
{ "total_agents": 150, "presents": 120, ... }
```

### Pour les listes (tableaux):
```json
// Format 1: tableau direct
[{...}, {...}]

// Format 2: avec wrapper "data"
{ "data": [{...}, {...}] }

// Format 3: avec wrapper "agents" ou "directions"
{ "agents": [{...}, {...}] }
{ "directions": [{...}, {...}] }
```

## ✅ Checklist de vérification

- [ ] Le backend est démarré et accessible
- [ ] L'URL de l'API dans `constants.js` est correcte
- [ ] Il y a des agents dans la base de données
- [ ] Il y a des pointages pour la date sélectionnée
- [ ] Le token JWT est valide
- [ ] Le mode Debug affiche des données (pas null)
- [ ] Les logs de la console ne montrent pas d'erreurs 401/403

## 🆘 Support

Si après avoir suivi ce guide le problème persiste:

1. Activez le mode Debug
2. Copiez les réponses API (bouton 📋)
3. Prenez un screenshot des logs de la console
4. Partagez ces informations

Je pourrai alors adapter le code pour gérer votre format de réponse API spécifique.
