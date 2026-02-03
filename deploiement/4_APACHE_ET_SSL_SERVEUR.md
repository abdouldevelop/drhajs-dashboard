# Etape 4 - Configuration Apache + SSL Certbot (Serveur)

Se connecter au serveur :

```bash
ssh root@213.199.36.68
```

## 4.1 - Creer le VirtualHost Apache

```bash
nano /etc/apache2/sites-available/pointage.stats.ci.conf
```

Coller ce contenu :

```apache
<VirtualHost *:80>
    ServerName pointage.stats.ci
    DocumentRoot /var/www/pointage.stats.ci

    <Directory /var/www/pointage.stats.ci>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    # React SPA : toutes les routes renvoient vers index.html
    FallbackResource /index.html

    ErrorLog ${APACHE_LOG_DIR}/pointage-error.log
    CustomLog ${APACHE_LOG_DIR}/pointage-access.log combined
</VirtualHost>
```

Sauvegarder : `Ctrl+O` puis `Entree` puis `Ctrl+X`

## 4.2 - Activer le module rewrite et le site

```bash
a2enmod rewrite
a2ensite pointage.stats.ci.conf
systemctl reload apache2
```

## 4.3 - Verifier que le HTTP fonctionne

Ouvrir dans le navigateur : http://pointage.stats.ci

Le DNS doit pointer vers 213.199.36.68 (enregistrement A).

## 4.4 - Activer SSL avec Certbot

```bash
certbot --apache -d pointage.stats.ci
```

Suivre les instructions. Certbot va :
- Generer le certificat Let's Encrypt
- Configurer le HTTPS dans Apache
- Rediriger automatiquement HTTP vers HTTPS

## 4.5 - Verifier le renouvellement automatique

```bash
certbot renew --dry-run
```

## 4.6 - Verification finale

Ouvrir https://pointage.stats.ci et verifier :
- La page de connexion s'affiche
- Le cadenas SSL est present
- Rafraichir la page sur /rh/pointages ne donne pas d'erreur 404

---

## Mise a jour future

Pour deployer une nouvelle version, repeter uniquement :

```
Machine locale :  npm run build
Machine locale :  scp -r dist/* root@213.199.36.68:/var/www/pointage.stats.ci/
```
