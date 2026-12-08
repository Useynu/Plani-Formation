# PLANI-FORMATION

### Application web de gestion et de planification des formations

**Version :** 1.0
**Statut :** Déployé et fonctionnel
**Type de projet :** Application web Full Stack

---

## 1. Présentation du projet

**Plani-Formation** est une application web conçue pour faciliter la gestion et la planification des activités d'un centre de formation.

L'application permet à un administrateur de centraliser les informations relatives aux formateurs, aux salles, aux groupes et aux cours.

Elle constitue une solution numérique destinée à remplacer les méthodes traditionnelles de gestion utilisant des fichiers Excel, des tableaux papier ou des calendriers partagés.

L'objectif principal est d'améliorer l'organisation des formations, de faciliter le suivi des activités et d'éviter les conflits de planification.

## 2. Objectifs du projet

Les principaux objectifs de Plani-Formation sont :

- Centraliser les informations du centre de formation.
- Gérer les formateurs, les salles et les groupes.
- Planifier les cours et suivre leur déroulement.
- Éviter les doubles réservations.
- Faciliter la consultation du planning.
- Sécuriser l'accès à l'application grâce à l'authentification.
- Améliorer l'organisation administrative.

## 3. Fonctionnalités principales

### 3.1 Authentification

- Inscription d'un utilisateur.
- Connexion sécurisée.
- Protection des pages et des fonctionnalités.
- Déconnexion.
- Réinitialisation du mot de passe par e-mail.

### 3.2 Tableau de bord

Le tableau de bord présente une vue générale des activités du centre de formation.

Il affiche notamment :

- Le nombre de formateurs.
- Le nombre de salles.
- Le nombre de groupes.
- Le nombre de cours.

### 3.3 Gestion des formateurs

- Ajouter un formateur.
- Consulter la liste des formateurs.
- Modifier les informations.
- Supprimer un formateur lorsque cela est autorisé.

### 3.4 Gestion des salles

- Ajouter une salle.
- Consulter les salles disponibles.
- Modifier les informations d'une salle.
- Supprimer une salle lorsque cela est autorisé.
- Gérer la capacité et les équipements.

### 3.5 Gestion des groupes

- Ajouter un groupe.
- Consulter les groupes.
- Modifier les informations.
- Supprimer un groupe lorsque cela est autorisé.
- Gérer le niveau et l'effectif.

### 3.6 Gestion des cours

- Créer un cours.
- Associer un formateur.
- Associer une salle.
- Associer un groupe.
- Définir une date de début et une date de fin.
- Modifier et supprimer les cours.
- Gérer le statut des cours.

### 3.7 Planning

Le module Planning permet de visualiser les cours programmés.

Il propose :

- La consultation des cours planifiés.
- Le filtrage par formateur.
- Le filtrage par salle.
- Le filtrage par groupe.
- La consultation des détails d'un cours.

### 3.8 Notifications

L'application permet d'afficher des notifications relatives aux activités de gestion, notamment lors de l'ajout de nouveaux cours.

## 4. Technologies utilisées

### Frontend

| Technologie  | Utilisation                                   |
| ------------ | --------------------------------------------- |
| React        | Création de l'interface utilisateur           |
| TypeScript   | Typage et fiabilité du code                   |
| Vite         | Environnement de développement et compilation |
| CSS          | Mise en forme et design                       |
| React Router | Navigation entre les pages                    |

### Backend

| Technologie | Utilisation                           |
| ----------- | ------------------------------------- |
| Node.js     | Environnement d'exécution             |
| NestJS      | Développement de l'API                |
| TypeScript  | Langage de programmation              |
| TypeORM     | Communication avec la base de données |
| JWT         | Authentification                      |
| Bcrypt      | Hachage des mots de passe             |
| Nodemailer  | Envoi des e-mails                     |

### Base de données

- PostgreSQL
- Neon PostgreSQL pour l'hébergement de la base de données.

### Outils de développement et de déploiement

- Visual Studio Code
- Postman
- Git
- GitHub
- Render

## 5. Architecture du projet

Le projet est organisé en deux parties principales :

```text
PLANI-FORMATION/
│
├── Backend/
│   ├── src/
│   │   ├── auth/
│   │   ├── formateurs/
│   │   ├── salles/
│   │   ├── groupes/
│   │   ├── cours/
│   │   ├── app.module.ts
│   │   └── main.ts
│   │
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── Planning/
│   │   ├── Parametres/
│   │   ├── components/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   └── package.json
│
└── README.md
```

## 6. Installation du projet en local

### Prérequis

Avant de commencer, il faut installer :

- Node.js
- npm
- PostgreSQL
- Git
- Visual Studio Code

### 6.1 Récupération du projet

Cloner le dépôt GitHub :

```bash
git clone https://github.com/Useynu/Plani-Formation.git
```

Entrer dans le dossier :

```bash
cd Plani-Formation
```

### 6.2 Installation du Backend

Entrer dans le dossier Backend :

```bash
cd Backend
```

Installer les dépendances :

```bash
npm install
```

Configurer les variables d'environnement dans un fichier `.env` à partir des paramètres nécessaires :

```env
PORT=3000

DB_HOST=
DB_PORT=5432
DB_USERNAME=
DB_PASSWORD=
DB_DATABASE=

JWT_SECRET=

FRONTEND_URL=

MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASSWORD=
```

Les valeurs doivent correspondre à la configuration de la base de données et du service de messagerie.

Lancer le serveur en développement :

```bash
npm run start:dev
```

Le backend sera accessible localement à l'adresse :

[http://localhost:3000](http://localhost:3000)

### 6.3 Installation du Frontend

Ouvrir un deuxième terminal et entrer dans le dossier Frontend :

```bash
cd Frontend
```

Installer les dépendances :

```bash
npm install
```

Créer un fichier `.env` contenant :

```env
VITE_API_URL=http://localhost:3000
```

Lancer le frontend :

```bash
npm run dev
```

Le frontend sera accessible à l'adresse :

[http://localhost:5173](http://localhost:5173)

## 7. API et communication

Le frontend communique avec le backend à travers des requêtes HTTP.

Les principales ressources de l'API sont :

| Ressource         | Fonction                              |
| ----------------- | ------------------------------------- |
| `/auth`           | Authentification et gestion du compte |
| `/formateurs`     | Gestion des formateurs                |
| `/salles`         | Gestion des salles                    |
| `/groupes`        | Gestion des groupes                   |
| `/cours`          | Gestion des cours                     |
| `/cours/planning` | Consultation du planning              |

Les opérations de gestion utilisent notamment les méthodes HTTP GET, POST, PATCH et DELETE.

Les routes protégées nécessitent une authentification par token JWT.

## 8. Sécurité

Plusieurs mécanismes ont été intégrés :

- Authentification avec JWT.
- Hachage des mots de passe avec Bcrypt.
- Protection des routes sensibles.
- Validation des données avec ValidationPipe.
- Gestion des erreurs et des conflits.
- Protection contre les conflits de réservation au niveau de PostgreSQL.

## 9. Gestion des conflits de planification

L'une des fonctionnalités importantes de Plani-Formation est la prévention des conflits.

Un cours ne doit pas créer de chevauchement incompatible avec un autre cours utilisant :

- Le même formateur.
- La même salle.
- Le même groupe.

Des contraintes PostgreSQL permettent également de protéger l'intégrité des réservations.

L'application vérifie aussi la cohérence des dates et la capacité des salles.

## 10. Déploiement

L'application est hébergée sur Render.

### Frontend

Adresse :

[https://plani-formation.onrender.com](https://plani-formation.onrender.com)

### Backend

Adresse :

[https://plani-formation-backend.onrender.com](https://plani-formation-backend.onrender.com)

### Base de données

La base de données PostgreSQL est hébergée sur Neon.

Les variables d'environnement permettent de configurer les connexions sans exposer les informations sensibles dans le code source.

## 11. État actuel du projet

Le projet Plani-Formation est opérationnel.

Les fonctionnalités principales ont été développées, testées et déployées.

Les tests réalisés ont notamment porté sur :

- L'inscription et la connexion.
- La gestion des formateurs.
- La gestion des salles.
- La gestion des groupes.
- La gestion des cours.
- La consultation du planning.
- Les filtres.
- La communication entre le frontend et le backend.
- La connexion à la base de données distante.

## 12. Auteur

**Projet :** Plani-Formation

**Réalisé par :** Ousseynou Badji

---

## 13. Conclusion

Plani-Formation apporte une solution numérique à la gestion des activités d'un centre de formation.

Grâce à son architecture , l'application permet de centraliser les ressources, de simplifier la planification et de sécuriser les opérations de gestion.

Ce projet a également permis de mettre en pratique plusieurs compétences en développement web, notamment avec React, TypeScript, NestJS, PostgreSQL et le déploiement d'applications web.
