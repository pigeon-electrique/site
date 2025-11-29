# Vérification de la Configuration Session

## Problèmes corrigés

### 1. ✅ SessionProvider amélioré
- Ajout de `refetchInterval` pour rafraîchir la session automatiquement
- Ajout de `refetchOnWindowFocus` pour synchroniser la session

### 2. ✅ Middleware corrigé
- `/logout` ajouté aux routes publiques
- Meilleure gestion des tokens

### 3. ✅ Pages profil/tickets améliorées
- Distinction entre `session === undefined` (chargement) et `session === null` (non connecté)
- Affichage d'un loader pendant le chargement
- Redirection uniquement si session est `null` (pas `undefined`)

### 4. ✅ Déconnexion améliorée
- Suppression de tous les cookies NextAuth possibles
- Nettoyage complet du localStorage et sessionStorage
- Redirection forcée avec timestamp

## Vérification de votre configuration .env

**IMPORTANT** : Vérifiez que votre fichier `.env` contient :

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre_secret_ici
MONGODB_URI=votre_uri_mongodb
GOOGLE_CLIENT_ID=votre_client_id
GOOGLE_CLIENT_SECRET=votre_client_secret
```

### Points critiques :

1. **NEXTAUTH_URL** :
   - Doit correspondre EXACTEMENT à l'URL de votre site
   - Pour localhost : `http://localhost:3000` (avec le port)
   - Pour production : `https://votre-domaine.com` (sans port)
   - **Sans le slash final** (`/`)

2. **NEXTAUTH_SECRET** :
   - Doit être une chaîne aléatoire d'au moins 32 caractères
   - Génération : `openssl rand -base64 32`
   - Ou en Node.js : `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

## Test de la session

### 1. Vérifier les cookies dans les DevTools

1. Ouvrez les DevTools (F12)
2. Onglet "Application" (Chrome) ou "Stockage" (Firefox)
3. Section "Cookies" → `http://localhost:3000`
4. Vous devriez voir :
   - `next-auth.session-token` (développement)
   - `next-auth.csrf-token` (développement)

### 2. Test de connexion

1. Connectez-vous avec Google
2. Vérifiez que les cookies apparaissent
3. Allez sur `/profil` → devrait fonctionner
4. Allez sur `/tickets` → devrait fonctionner

### 3. Test de déconnexion

1. Cliquez sur "Déconnexion" dans le menu
2. Vérifiez que les cookies sont supprimés dans les DevTools
3. Vérifiez que vous êtes redirigé vers la page d'accueil
4. Vérifiez que vous n'êtes plus connecté

## Dépannage

### Si la session n'est pas reconnue :

1. **Vérifiez NEXTAUTH_URL** :
   ```bash
   # Dans votre terminal
   echo $NEXTAUTH_URL
   # Ou vérifiez votre .env
   ```

2. **Redémarrez le serveur** :
   ```bash
   # Arrêtez (Ctrl+C) et relancez
   npm run dev
   ```

3. **Videz le cache du navigateur** :
   - Chrome : Ctrl+Shift+Delete
   - Firefox : Ctrl+Shift+Delete
   - Ou ouvrez en navigation privée

4. **Vérifiez les cookies** :
   - Les cookies NextAuth sont `httpOnly` (sécurité)
   - Ils ne sont pas visibles dans `document.cookie`
   - Utilisez les DevTools pour les voir

### Si la déconnexion ne fonctionne pas :

1. Ouvrez la console du navigateur (F12)
2. Vérifiez s'il y a des erreurs
3. Vérifiez les cookies dans les DevTools
4. Essayez de supprimer manuellement les cookies
5. Rechargez la page

## Commandes utiles

```bash
# Vérifier les variables d'environnement
node -e "console.log(process.env.NEXTAUTH_URL)"

# Générer un nouveau secret
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

