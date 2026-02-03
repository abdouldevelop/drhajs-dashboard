# Etape 3 - Envoi des fichiers vers le serveur (Machine locale)

Depuis le dossier du projet, envoyer les fichiers via SCP :

```bash
scp -r dist/* root@213.199.36.68:/var/www/pointage.stats.ci/
```

Verifier que le transfert s'est bien passe :

```bash
ssh root@213.199.36.68 "ls -la /var/www/pointage.stats.ci/"
```

Le dossier doit contenir au minimum : `index.html`, `assets/`

---

Passer ensuite au fichier : **4_APACHE_ET_SSL_SERVEUR.md**
