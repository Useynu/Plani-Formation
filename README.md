# PLANI-FORMATION

### Application web de gestion et de planification des formations

Plani-Formation est une application web conçue pour faciliter la gestion des activités d'un centre de formation. Elle permet de centraliser les informations relatives aux formateurs, aux salles, aux groupes d'apprenants et aux cours, tout en proposant un planning et une gestion sécurisée des utilisateurs.

---

## 1. Présentation du projet

Dans certains centres de formation, la gestion des cours repose encore sur des fichiers Excel, des calendriers partagés ou des documents dispersés.

Cette organisation peut provoquer plusieurs difficultés :

- Les doubles réservations de salles.
- Les conflits d'horaires entre formateurs.
- Les chevauchements de cours pour un même groupe.
- La difficulté à retrouver les informations.
- Le manque de centralisation des données.
- La difficulté à suivre les modifications du planning.

Plani-Formation apporte une solution en regroupant ces fonctionnalités dans une seule application web.

## 2. Objectifs du projet

Les principaux objectifs sont :

- Centraliser les informations du centre de formation.
- Gérer les formateurs, les salles et les groupes.
- Planifier les cours.
- Éviter les conflits de réservation.
- Vérifier la capacité des salles.
- Consulter et filtrer le planning.
- Informer l'utilisateur des opérations importantes.
- Sécuriser l'accès grâce à l'authentification.
- Séparer les données de chaque utilisateur.

## 3. Fonctionnalités principales

### 3.1 Authentification et gestion des comptes

- Inscription des utilisateurs.
- Connexion sécurisée.
- Déconnexion.
- Authentification avec JWT.
- Hachage des mots de passe avec bcrypt.
- Consultation du profil connecté.
- Mot de passe oublié.
- Réinitialisation du mot de passe par e-mail.

### 3.2 Gestion des formateurs

- Ajouter un formateur.
- Afficher la liste des formateurs.
- Modifier les informations.
- Supprimer un formateur.
- Gérer le nom, le prénom, l'e-mail, la spécialité et le téléphone.

### 3.3 Gestion des salles

- Ajouter une salle.
- Afficher les salles.
- Modifier une salle.
- Supprimer une salle.
- Définir la capacité.
- Renseigner les équipements disponibles.

### 3.4 Gestion des groupes

- Ajouter un groupe.
- Afficher les groupes.
- Modifier les informations.
- Supprimer un groupe.
- Définir l'effectif et le niveau.

### 3.5 Gestion des cours

- Ajouter un cours.
- Consulter les cours.
- Modifier un cours.
- Supprimer un cours.
- Affecter un formateur.
- Réserver une salle.
- Associer un groupe.
- Définir les dates et les horaires.
- Gérer le statut du cours : PLANIFIE ou ANNULE.

### 3.6 Gestion du planning

- Consulter les cours programmés.
- Afficher les cours sur une période.
- Filtrer par formateur.
- Filtrer par salle.
- Filtrer par groupe.
- Ajouter un cours depuis l'interface de planning.
- Consulter les détails d'un cours.

### 3.7 Notifications

L'application affiche des notifications liées à certaines opérations, notamment lorsqu'un nouveau cours est ajouté.

### 3.8 Gestion multi-utilisateurs

Chaque utilisateur possède ses propres données.

Les données sont séparées pour :

- Les formateurs.
- Les salles.
- Les groupes.
- Les cours.
- Le planning associé.

Un utilisateur ne peut pas consulter ou modifier les données d'un autre utilisateur.

Cette séparation est contrôlée côté backend grâce à l'identifiant de l'utilisateur authentifié.

## 4. Technologies utilisées

### Backend

| Technologie | Utilisation                              |
| ----------- | ---------------------------------------- |
| Node.js     | Environnement d'exécution                |
| NestJS      | Développement de l'API                   |
| TypeScript  | Langage de programmation                 |
| TypeORM     | Gestion des entités et accès aux données |
| PostgreSQL  | Base de données relationnelle            |
| JWT         | Authentification                         |
| Passport    | Gestion de l'authentification            |
| bcrypt      | Hachage des mots de passe                |
| Nodemailer  | Envoi des e-mails                        |

### Frontend

| Technologie  | Utilisation                              |
| ------------ | ---------------------------------------- |
| React        | Création de l'interface                  |
| TypeScript   | Typage des données                       |
| Vite         | Outil de développement et de compilation |
| React Router | Navigation entre les pages               |
| CSS          | Mise en forme de l'interface             |
| Fetch API    | Communication avec le backend            |

### Outils complémentaires

- Git : gestion des versions.
- GitHub : hébergement du code source.
- Postman : tests des API.
- pgAdmin : administration PostgreSQL.
- Render : hébergement du frontend et du backend.
- Neon : base de données PostgreSQL en production.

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
│   ├── package.json
│   └── tsconfig.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── index.html
│
├── README.md
└── .gitignore
```

*Cette arborescence présente les principaux éléments du projet. Les fichiers et sous-dossiers peuvent être plus nombreux dans le code réel.*

## 6. Base de données

Le projet utilise PostgreSQL.

La base de données contient principalement les tables suivantes :

| Table     | Description                            |
| --------- | -------------------------------------- |
| users     | Comptes des utilisateurs               |
| formateur | Informations des formateurs            |
| salle     | Informations des salles                |
| groupe    | Informations des groupes               |
| cours     | Informations des cours et réservations |

### Relations principales

- Un utilisateur possède plusieurs formateurs.
- Un utilisateur possède plusieurs salles.
- Un utilisateur possède plusieurs groupes.
- Un utilisateur possède plusieurs cours.
- Un cours est associé à un formateur.
- Un cours est associé à une salle.
- Un cours est associé à un groupe.

### Gestion des relations

Les clés étrangères assurent la cohérence entre les tables.

La colonne `user_id` permet d'identifier le propriétaire de chaque enregistrement dans les quatre tables métier.

La base utilise également des contraintes PostgreSQL pour empêcher les conflits de réservation.

## 7. Installation du projet

### Prérequis

Avant de commencer, il faut installer :

- Node.js.
- npm.
- PostgreSQL.
- Git.
- Un éditeur de code comme Visual Studio Code.
- pgAdmin (facultatif, mais recommandé).

### Récupération du projet

Cloner le dépôt GitHub :

```bash
git clone https://github.com/Useynu/Plani-Formation.git
```

Accéder au projet :

```bash
cd Plani-Formation
```

## 8. Installation et lancement du backend

Accéder au dossier Backend :

```bash
cd Backend
```

Installer les dépendances :

```bash
npm install
```

Configurer les variables d'environnement dans un fichier `.env` à partir de la configuration attendue par le backend.

Exemple de variables à renseigner :

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=VOTRE_MOT_DE_PASSE
DB_DATABASE=Plani-Formation
DB_SSL=false

JWT_SECRET=VOTRE_SECRET_JWT

```

Les paramètres de messagerie SMTP doivent également être configurés pour activer la réinitialisation du mot de passe.

**Attention :** les valeurs réelles des mots de passe et des secrets ne doivent jamais être publiées sur GitHub.

Lancer le backend en mode développement :

```bash
npm run start:dev
```

Par défaut, l'API locale est accessible à l'adresse :

```text
http://localhost:3000
```

## 9. Installation et lancement du frontend

Ouvrir un autre terminal et accéder au dossier Frontend :

```bash
cd Frontend
```

Installer les dépendances :

```bash
npm install
```

Créer ou configurer le fichier `.env` du frontend :

```env
VITE_API_URL=http://localhost:3000
```

Lancer le frontend :

```bash
npm run dev
```

L'interface locale est accessible à l'adresse :

```text
http://localhost:5173
```

## 10. API et communication

Le frontend communique avec le backend grâce aux requêtes HTTP.

Les principales méthodes utilisées sont :

| Méthode | Rôle                  |
| ------- | --------------------- |
| GET     | Récupérer des données |
| POST    | Créer des données     |
| PATCH   | Modifier des données  |
| DELETE  | Supprimer des données |

### Principales routes de l'application

| Module           | Route                      | Fonction                    |
| ---------------- | -------------------------- | --------------------------- |
| Authentification | POST /auth/register        | Inscription                 |
| Authentification | POST /auth/login           | Connexion                   |
| Authentification | GET /auth/profile          | Profil connecté             |
| Authentification | POST /auth/forgot-password | Demande de réinitialisation |
| Authentification | POST /auth/reset-password  | Réinitialisation            |
| Formateurs       | /formateurs                | Gestion des formateurs      |
| Salles           | /salles                    | Gestion des salles          |
| Groupes          | /groupes                   | Gestion des groupes         |
| Cours            | /cours                     | Gestion des cours           |
| Planning         | GET /cours/planning        | Consultation du planning    |

Les routes de gestion nécessitent un jeton d'authentification lorsque leur accès est protégé.

### Authentification des requêtes

Le frontend transmet le JWT dans le header HTTP :

```http
Authorization: Bearer ACCESS_TOKEN
```

Le backend vérifie le jeton avant d'autoriser l'accès aux ressources protégées.

## 11. Sécurité et règles métier

Plusieurs mécanismes assurent la sécurité et la cohérence des données :

- Authentification par JWT.
- Hachage des mots de passe avec bcrypt.
- Protection des routes avec JwtAuthGuard.
- Validation des données avec les DTO.
- Vérification des droits d'accès.
- Filtrage des données par `user_id`.
- Vérification de la capacité des salles.
- Vérification de la validité des dates.
- Détection des conflits de réservation.
- Protection des relations entre les tables.

### Exemples de règles métier

**Règle 1 : dates**

La date de fin doit être postérieure à la date de début.

**Règle 2 : capacité**

L'effectif du groupe ne doit pas dépasser la capacité de la salle.

**Règle 3 : disponibilité**

Un formateur, une salle ou un groupe ne doit pas avoir deux cours incompatibles sur le même créneau.

**Règle 4 : isolation**

Un utilisateur ne peut manipuler que les données qui lui appartiennent.

## 12. Tests de l'application

Les tests de l'API peuvent être effectués avec Postman.

Les principaux scénarios à tester sont :

- Inscription d'un utilisateur.
- Connexion.
- Accès au profil.
- Création d'un formateur.
- Modification d'un formateur.
- Suppression d'un formateur.
- Gestion des salles.
- Gestion des groupes.
- Création et modification des cours.
- Vérification des conflits.
- Vérification de la capacité.
- Consultation du planning.
- Accès refusé sans authentification.
- Séparation des données entre deux utilisateurs.

## 13. Déploiement

L'application est déployée avec Render et Neon.

### Frontend

Adresse de production :

[https://plani-formation.onrender.com](https://plani-formation.onrender.com)

Configuration principale :

- Dossier racine : `Frontend`
- Commande de compilation : `npm install && npm run build`
- Dossier de publication : `dist`
- Variable d'environnement : `VITE_API_URL`

Une règle de réécriture permet à React Router de gérer les routes de l'application.

### Backend

Adresse de production :

[https://plani-formation-backend.onrender.com](https://plani-formation-backend.onrender.com)

Configuration principale :

- Dossier racine : `Backend`
- Commande de compilation : `npm install --include=dev && npm run build`
- Commande de démarrage : `npm run start:prod`

Les variables d'environnement de production sont configurées directement dans Render.

### Base de données

La base de données de production est hébergée sur Neon.

- Système : PostgreSQL.
- Base : `neondb`.
- Branche utilisée : `production`.
- Connexion sécurisée avec SSL.

La base locale PostgreSQL et la base Neon de production sont indépendantes.

## 14. Sauvegarde et maintenance

Il est recommandé de :

- Effectuer régulièrement des sauvegardes de la base de données.
- Conserver une copie du projet.
- Vérifier les logs du backend.
- Tester les principales fonctionnalités après chaque déploiement.
- Vérifier les variables d'environnement.
- Contrôler les accès et les permissions.
- Ne jamais publier les fichiers contenant des secrets.

Les modifications du schéma PostgreSQL doivent être réalisées de manière contrôlée et après sauvegarde.

## 15. Gestion des versions

Le projet utilise Git et GitHub.

Dépôt :

[https://github.com/Useynu/Plani-Formation](https://github.com/Useynu/Plani-Formation)

Branche principale :
text
main

Dernier commit de la version multi-utilisateurs :

500dc4b - Ajout de la gestion multi-utilisateur

Commandes courantes :

bash
git status
git add .
git commit -m "Description des modifications"
git push origin main

## 16. Améliorations futures possibles

Plusieurs évolutions peuvent être envisagées :

- Gestion de plusieurs établissements de formation.
- Gestion des rôles et permissions.
- Espace administrateur.
- Notifications persistantes.
- Envoi automatique de rappels de cours.
- Export du planning en PDF ou Excel.
- Statistiques avancées.
- Gestion des présences
- Historique des modifications.

Sauvegardes automatisées.

Renforcement de la supervision et de la sécurité.

**Nom du projet :** Plani-Formation

**Dépôt GitHub :**
[https://github.com/Useynu/Plani-Formation]

**Technologies principales :**
NestJS, React, TypeScript, PostgreSQL.

**Hébergement :**
Render et Neon.

## Conclusion

Plani-Formation est une application web de gestion et de planification des formations qui centralise les ressources pédagogiques et facilite l'organisation des cours.

Elle intègre la gestion des formateurs, des salles, des groupes, des cours, du planning et des comptes utilisateurs.

La gestion multi-utilisateurs permet à chaque compte de travailler avec ses propres données, tout en assurant leur séparation côté backend.

Le projet met en pratique plusieurs technologies modernes du développement web, depuis la conception de la base de données jusqu'au déploiement .
