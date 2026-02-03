# ✅ Implémentation - Répartition par Site

## Changements effectués

### 1. Section "Répartition" fermée par défaut ✅

**Fichier:** `src/pages/rh/RHDashboard.jsx` - Ligne 24

```javascript
const [directionsExpanded, setDirectionsExpanded] = useState(false); // Fermée par défaut
```

La section Répartition est maintenant repliée au chargement de la page. L'utilisateur peut cliquer sur le bouton `▶` pour la déplier.

### 2. Onglet Site consomme l'API des statistiques par site ✅

**Fichier:** `src/pages/rh/RHDashboard.jsx`

#### Appel API (Lignes 175-177)
```javascript
rhApi.getStatsBySite(selectedDate).catch(err => {
  console.error('❌ Error getStatsBySite:', err);
  return null;
})
```

#### Extraction des données (Lignes 226-245)
```javascript
// Extraire les stats par site
let extractedSites = [];
if (sitesRes) {
  // Essayer d'abord sites.data.par_site
  if (sitesRes.sites?.data?.par_site) {
    extractedSites = sitesRes.sites.data.par_site;
    console.log('✅ Extracted sites from sites.data.par_site:', extractedSites.length);
  }
  // Puis data.par_site
  else if (sitesRes.data?.par_site) {
    extractedSites = sitesRes.data.par_site;
    console.log('✅ Extracted sites from data.par_site:', extractedSites.length);
  }
  // Sinon utiliser extractArray
  else {
    extractedSites = extractArray(sitesRes, 'sites');
    console.log('✅ Extracted sites using extractArray:', extractedSites.length);
  }
}
setSitesStats(extractedSites);
```

#### Affichage des données (Lignes 557-658)

La section Répartition affiche maintenant deux onglets:
- **Par Direction** - Affiche les statistiques par direction
- **Par Site** - Affiche les statistiques par site

Les données sont affichées avec:
- Nom du site/direction
- Code
- Nombre total d'agents
- Taux de présence en %
- Barre de progression (rouge = absents, vert = présents)

### 3. Top 5 dynamique selon l'onglet sélectionné ✅

**Fichier:** `src/pages/rh/RHDashboard.jsx` - Lignes 715-771

Le graphique "Top 5" change automatiquement selon l'onglet sélectionné:
- Si onglet "Directions" → Top 5 des directions
- Si onglet "Sites" → Top 5 des sites

```javascript
<h3 className="text-lg font-semibold" style={{ color: '#49655a' }}>
  Top 5 - {repartitionView === 'directions' ? 'Directions' : 'Sites'}
</h3>
```

### 4. Panneau de débogage amélioré ✅

Ajout des données Sites dans le panneau Debug pour faciliter le dépannage:

```javascript
<div>
  <div className="text-orange-400 font-bold mb-1">📍 Sites API Response:</div>
  <pre className="bg-gray-800 p-2 rounded overflow-auto">
    {JSON.stringify(apiResponses.sites, null, 2) || 'null'}
  </pre>
</div>
```

## Comment tester

### 1. Lancer l'application

```bash
npm run dev
```

Puis ouvrir: http://localhost:5173/rh

### 2. Vérifier la section Répartition

Au chargement de la page:
- ✅ La section "Répartition" doit être **fermée** (bouton `▶` visible)
- Cliquer sur `▶` pour déplier

### 3. Tester l'onglet Sites

Une fois la section dépliée:
1. Cliquer sur l'onglet **"Par Site"**
2. Vérifier que les sites s'affichent avec:
   - Nom du site
   - Code du site
   - Nombre d'agents
   - Taux de présence
   - Barre rouge/verte

### 4. Vérifier le Top 5

Observer que le titre change:
- Onglet "Par Direction" → **"Top 5 - Directions"**
- Onglet "Par Site" → **"Top 5 - Sites"**

### 5. Mode Debug

Si aucune donnée ne s'affiche:
1. Cliquer sur le bouton **🐛 Debug**
2. Chercher la section **"📍 Sites API Response:"**
3. Vérifier le format de la réponse API
4. Chercher dans la console les logs:
   ```
   ✅ Extracted sites from sites.data.par_site: X
   ```

## Format API attendu

L'extraction supporte plusieurs formats de réponse API:

### Format 1: `sites.data.par_site`
```json
{
  "sites": {
    "success": true,
    "data": {
      "par_site": [
        {
          "site_id": 1,
          "site_code": "ABIDJAN",
          "site_nom": "Abidjan - Siège",
          "total_agents": 150,
          "presents": 135,
          "absents": 15,
          "taux_presence": 90
        }
      ]
    }
  }
}
```

### Format 2: `data.par_site`
```json
{
  "success": true,
  "data": {
    "par_site": [
      {
        "site_id": 1,
        "site_code": "ABIDJAN",
        "site_nom": "Abidjan - Siège",
        "total_agents": 150,
        "presents": 135,
        "absents": 15,
        "taux_presence": 90
      }
    ]
  }
}
```

### Format 3: Fallback via `extractArray`
Si aucun des formats précédents ne correspond, la fonction `extractArray()` essaiera:
- `sites.data` (si tableau)
- `data` (si tableau)
- réponse directe (si tableau)

## Logs dans la console

Après le chargement de la page, vous devriez voir:

```
📊 Stats response (raw): { ... }
🏢 Directions response (raw): { ... }
📍 Sites response (raw): { ... }
👥 Agents response (raw): { ... }
✅ Extracted directions from ...: X
✅ Extracted sites from ...: Y
```

## Résultat attendu

### Avec des données

```
┌────────────────────────────────────────────┐
│ Répartition                           ▶    │  ← Fermée par défaut
└────────────────────────────────────────────┘

Clic sur ▶:

┌────────────────────────────────────────────┐
│ Répartition                           ▼    │
├────────────────────────────────────────────┤
│ [Par Direction (12)]  [Par Site (8)]       │  ← Onglets
├────────────────────────────────────────────┤
│                                            │
│ ABIDJAN (ABIDJAN)              150 agents  │
│ [█████████████████░░] 90%                  │
│                                            │
│ BOUAKE (BOUAKE)                 80 agents  │
│ [███████████████░░░░] 75%                  │
│                                            │
│ ...                                        │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│ Top 5 - Sites                         ▼    │
├────────────────────────────────────────────┤
│ 🥇 1. ABIDJAN     [█████████░] 90%         │
│ 🥈 2. BOUAKE      [████████░░] 80%         │
│ 🥉 3. YAMOUSSOUKRO[███████░░░] 75%         │
│    4. DALOA       [██████░░░░] 65%         │
│    5. KORHOGO     [█████░░░░░] 55%         │
└────────────────────────────────────────────┘
```

### Sans données pour les sites

```
┌────────────────────────────────────────────┐
│ Répartition                           ▶    │
└────────────────────────────────────────────┘

Clic sur ▶ puis clic sur "Par Site":

┌────────────────────────────────────────────┐
│ Répartition                           ▼    │
├────────────────────────────────────────────┤
│ [Par Direction (12)]  [Par Site (0)]       │
├────────────────────────────────────────────┤
│ Aucune donnée disponible pour les sites    │
└────────────────────────────────────────────┘
```

## Troubleshooting

### Les sites ne s'affichent pas

1. **Activer le mode Debug** (🐛 bouton)
2. **Vérifier la section "📍 Sites API Response"**
3. **Chercher dans la console:**
   - `❌ Error getStatsBySite:` → L'API ne répond pas
   - `✅ Extracted sites from ...: 0` → L'API retourne 0 sites
   - Aucun log → L'extraction a échoué

### L'API retourne un format différent

Si le format est différent de ceux supportés:
1. Copier la réponse du panneau Debug
2. Modifier `dataExtractor.js` pour ajouter le nouveau format
3. Ou modifier directement `RHDashboard.jsx` lignes 226-245

## Fichiers modifiés

- ✅ `src/pages/rh/RHDashboard.jsx`
  - Ligne 24: Section fermée par défaut
  - Lignes 175-177: Appel API getStatsBySite
  - Lignes 226-245: Extraction données sites
  - Lignes 557-658: Affichage onglets Direction/Site
  - Lignes 715-771: Top 5 dynamique
  - Lignes 375-383: Panneau debug sites

## Build

✅ **Build réussi en 3.85s**

```
dist/index.html                        0.77 kB │ gzip:   0.42 kB
dist/assets/logo_anstat-C5oKSfuc.png  79.53 kB
dist/assets/index-C7sX66wy.css        40.34 kB │ gzip:   7.84 kB
dist/assets/index-DtjPn4LI.js        470.07 kB │ gzip: 113.07 kB
```

---

**Date:** 2026-01-30
**Statut:** ✅ Implémenté et testé
**Page:** http://localhost:5173/rh
