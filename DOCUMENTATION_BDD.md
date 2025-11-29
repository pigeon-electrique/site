# Documentation Base de Données MongoDB

## 📁 Emplacement des Modèles

Tous les modèles MongoDB se trouvent dans : **`lib/models/`**

### Fichiers disponibles :
- `lib/models/User.ts` - Modèle utilisateur
- `lib/models/Ticket.ts` - Modèle ticket
- `lib/models/Music.ts` - Modèle musique
- `lib/models/Application.ts` - Modèle candidature

## 🔐 Rôles Disponibles

Les rôles sont définis dans :
- **`types/index.ts`** (ligne 1)
- **`lib/models/User.ts`** (ligne 32)

### Liste des rôles :
```typescript
'visitor'  // Visiteur (non connecté)
'user'     // Utilisateur de base (par défaut)
'member'   // Membre (accès aux sons)
'admin'    // Administrateur (gestion des tickets)
'owner'    // Propriétaire (gestion complète + rôles + musiques)
```

### Hiérarchie des permissions :
```
visitor < user < member < admin < owner
```

## 📊 Structure des Collections MongoDB

### Collection : `users`
```javascript
{
  _id: ObjectId,
  name: String,           // Pseudo (unique)
  email: String,          // Email (unique)
  password: String,       // Hash bcrypt (optionnel si Google OAuth)
  image: String,          // URL photo de profil (optionnel)
  role: String,           // 'visitor' | 'user' | 'member' | 'admin' | 'owner'
  ipAddress: String,      // Dernière IP (optionnel)
  lastLogin: Date,        // Dernière connexion (optionnel)
  createdAt: Date,        // Date de création
  updatedAt: Date         // Date de modification
}
```

### Collection : `tickets`
```javascript
{
  _id: ObjectId,
  userId: ObjectId,       // Référence vers User
  status: String,         // 'pending' | 'in_progress' | 'archived' | 'closed'
  messages: [{
    userId: ObjectId,     // Référence vers User
    content: String,      // Contenu du message
    createdAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Collection : `musics`
```javascript
{
  _id: ObjectId,
  title: String,          // Titre de la musique
  artist: String,         // Artiste
  url: String,            // URL du fichier audio
  contributor: String,    // Nom du contributeur
  contributorId: ObjectId, // Référence vers User
  duration: Number,       // Durée en secondes
  createdAt: Date,
  updatedAt: Date
}
```

### Collection : `applications`
```javascript
{
  _id: ObjectId,
  userId: ObjectId,       // Référence vers User
  answers: [{
    question: String,     // Question
    answer: String       // Réponse
  }],
  status: String,         // 'pending' | 'accepted' | 'rejected'
  createdAt: Date,
  updatedAt: Date
}
```

## 🎯 Comment se donner un rôle en BDD

### Méthode 1 : Via MongoDB Atlas (Interface Web)
1. Connectez-vous à MongoDB Atlas
2. Allez dans votre cluster → Collections
3. Trouvez la collection `users`
4. Trouvez votre document utilisateur (par email ou pseudo)
5. Modifiez le champ `role` avec une de ces valeurs :
   - `visitor`
   - `user`
   - `member`
   - `admin`
   - `owner`

### Méthode 2 : Via le panel admin (si vous avez déjà un compte)
1. Connectez-vous avec un compte qui a le rôle `owner`
2. Allez sur `/admin/roles`
3. Modifiez votre rôle via l'interface

### Méthode 3 : Via MongoDB Compass (Application Desktop)
1. Connectez-vous à votre base MongoDB
2. Sélectionnez la base de données (nom défini dans MONGODB_URI)
3. Collection `users`
4. Trouvez votre utilisateur
5. Modifiez `role: "owner"` (ou autre)

### Méthode 4 : Via un script Node.js
Créez un fichier `scripts/set-role.js` :
```javascript
const mongoose = require('mongoose')
require('dotenv').config()

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String
}, { timestamps: true })

const User = mongoose.model('User', UserSchema)

async function setRole() {
  await mongoose.connect(process.env.MONGODB_URI)
  
  // Remplacez par votre email
  const user = await User.findOneAndUpdate(
    { email: 'votre@email.com' },
    { role: 'owner' },
    { new: true }
  )
  
  console.log('Rôle mis à jour:', user)
  await mongoose.disconnect()
}

setRole()
```

## 📝 Statuts des Tickets

Définis dans **`types/index.ts`** (ligne 3) :
```typescript
'pending'      // En attente
'in_progress'  // En cours
'archived'     // Archivé
'closed'       // Fermé
```

## 📝 Statuts des Candidatures

Définis dans **`lib/models/Application.ts`** :
```typescript
'pending'   // En attente
'accepted'  // Acceptée
'rejected'  // Refusée
```

## 🔍 Nom de la Base de Données

Le nom de la base de données est défini dans votre **`.env`** :
```
MONGODB_URI=mongodb+srv://.../NOM_DE_LA_BASE?...
```

Par défaut, si non spécifié, MongoDB utilise le nom après le dernier `/` avant le `?`.

## ⚠️ Important

- Le rôle `owner` a accès à TOUT (gestion des rôles, musiques, etc.)
- Le rôle `admin` peut gérer les tickets mais pas les rôles
- Le rôle `member` a accès aux sons en plus des fonctionnalités de base
- Le rôle `user` est le rôle par défaut à l'inscription
- Le rôle `visitor` est pour les utilisateurs non connectés (rarement en BDD)

