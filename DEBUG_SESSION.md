# Debug Session NextAuth

## Problèmes identifiés et corrigés

### 1. ✅ Session invalide après suppression utilisateur
- **Problème** : L'utilisateur restait connecté même après suppression de la BDD
- **Solution** : Le callback JWT vérifie maintenant si l'utilisateur existe toujours et invalide le token si supprimé

### 2. ✅ Boutons du menu profil
- **Problème** : Les liens Profil et Tickets ne fonctionnaient pas
- **Solution** : Changés en boutons avec `window.location.href` pour forcer la navigation

### 3. ✅ Déconnexion
- **Problème** : La déconnexion ne fonctionnait pas
- **Solution** : 
  - API `/api/auth/force-logout` créée
  - Nettoyage complet des cookies, localStorage et sessionStorage
  - Redirection forcée

## Vérification des cookies NextAuth

### Comment voir les cookies NextAuth

Les cookies NextAuth sont **httpOnly** (sécurité), donc invisibles dans la console JavaScript, mais visibles dans les DevTools :

1. **Chrome/Edge** :
   - F12 → Onglet "Application" → "Cookies" → `http://localhost:3000`
   - Cherchez : `next-auth.session-token` ou `__Secure-next-auth.session-token`

2. **Firefox** :
   - F12 → Onglet "Stockage" → "Cookies" → `http://localhost:3000`

3. **Console JavaScript** :
   ```javascript
   // Ne fonctionnera PAS car httpOnly
   console.log(document.cookie)
   
   // Mais vous pouvez voir dans les DevTools
   ```

### Cookies attendus

- **Développement** : `next-auth.session-token`
- **Production** : `__Secure-next-auth.session-token`
- **CSRF** : `next-auth.csrf-token` ou `__Host-next-auth.csrf-token`

## Configuration .env requise

Vérifiez que votre `.env` contient :

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre_secret_ici
MONGODB_URI=votre_uri_mongodb
```

**Important** : `NEXTAUTH_URL` doit correspondre exactement à l'URL de votre site (avec le port si nécessaire).

## Test de déconnexion

1. **Test manuel** :
   - Cliquez sur "Déconnexion" dans le menu profil
   - Vérifiez que vous êtes redirigé vers `/`
   - Vérifiez que le menu profil n'apparaît plus

2. **Test après suppression utilisateur** :
   - Supprimez votre utilisateur de MongoDB
   - Rechargez la page
   - La session devrait être invalidée automatiquement

3. **Test des cookies** :
   - Ouvrez les DevTools → Application → Cookies
   - Cliquez sur "Déconnexion"
   - Les cookies `next-auth.*` devraient disparaître

## Debug en cas de problème

### Si les cookies ne s'affichent pas

1. Vérifiez `NEXTAUTH_URL` dans `.env`
2. Redémarrez le serveur Next.js
3. Videz le cache du navigateur (Ctrl+Shift+Delete)
4. Testez en navigation privée

### Si la session persiste après suppression

1. Vérifiez que le callback JWT est bien appelé (logs dans la console serveur)
2. Vérifiez la connexion MongoDB
3. Vérifiez que l'utilisateur est bien supprimé de la BDD

### Console serveur

Avec `debug: true` dans `authOptions`, vous verrez les logs NextAuth dans la console serveur.

## Commandes utiles

```bash
# Vérifier les variables d'environnement
echo $NEXTAUTH_URL
echo $NEXTAUTH_SECRET

# Redémarrer le serveur
npm run dev
```

## Test complet

1. ✅ Créer un compte
2. ✅ Se connecter
3. ✅ Vérifier les cookies dans DevTools
4. ✅ Cliquer sur Profil → doit rediriger
5. ✅ Cliquer sur Tickets → doit rediriger
6. ✅ Cliquer sur Déconnexion → doit déconnecter
7. ✅ Supprimer l'utilisateur de MongoDB
8. ✅ Recharger la page → doit être déconnecté

