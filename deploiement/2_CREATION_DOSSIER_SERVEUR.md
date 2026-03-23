# Etape 2 - Creation du dossier sur le serveur

Se connecter au serveur :

```bash
ssh root@213.199.36.68
```

Creer le repertoire et configurer les permissions :

```bash
mkdir -p /var/www/pointage.stats.ci
chown -R www-data:www-data /var/www/pointage.stats.ci
chmod -R 755 /var/www/pointage.stats.ci
```

Se deconnecter du serveur :

```bash
exit
```

---

Passer ensuite au fichier : **3_ENVOI_FICHIERS_SCP.md**
