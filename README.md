# Site NotSoBad

Site web pour la faction NotSoBad sur Paladium.

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Configurer les variables d'environnement :
```bash
cp .env.example .env
```

Puis remplir les variables dans `.env` :
- `NEXTAUTH_URL` : URL de votre site (ex: http://localhost:3000)
- `NEXTAUTH_SECRET` : Clé secrète générée (utilisez `openssl rand -base64 32`)
- `MONGODB_URI` : URI de connexion MongoDB Atlas
- `GOOGLE_CLIENT_ID` : ID client Google OAuth
- `GOOGLE_CLIENT_SECRET` : Secret client Google OAuth
- `DISCORD_INVITE_URL` : URL d'invitation Discord (optionnel)

3. Lancer le serveur de développement :
```bash
npm run dev
```

## Structure du projet

- `/app` : Pages et routes Next.js 14 (App Router)
- `/components` : Composants réutilisables
- `/lib` : Utilitaires, configurations, modèles
- `/types` : Types TypeScript
- `/public` : Fichiers statiques

## Rôles

- **Visiteur** : Accès limité (Accueil, Présentation, Discord, Connexion, Inscription)
- **User/Member** : Accès complet sauf admin et sons
- **Member** : Accès + Sons
- **Admin** : Accès complet + gestion des tickets
- **Owner** : Accès complet + gestion des rôles et musiques

