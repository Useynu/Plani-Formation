# Plani-Formation

**Application web de gestion et de planification des formations.**

## 1. Présentation

Plani-Formation est une application web qui facilite la gestion des formateurs, des salles, des groupes et des cours dans un centre de formation.

## 2. Technologies utilisées

- **Backend :** NestJS, TypeScript, TypeORM.
- **Frontend :** React, TypeScript, Vite.
- **Base de données :** PostgreSQL.
- **Outils :** VS Code, Postman, Git et GitHub.

## 3. Fonctionnalités principales

- Gestion des formateurs, salles et groupes.
- Gestion des cours.
- Planning hebdomadaire.
- Détection des conflits horaires.
- Vérification de la capacité des salles.
- Tableau de bord et notifications.

## 4. Installation

Récupérer le projet :

git clone https://github.com/Useynu/Plani-Formation.git

### Backend
bash
cd Backend
npm install
npm run start:dev

### Frontend

Dans un deuxième terminal :

bash
cd Frontend
npm install
npm run dev

## 5. Configuration

Configurer PostgreSQL dans le fichier `.env` du Backend :

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=********
DB_DATABASE=plani_formation

## 6. Accès à l'application

- Frontend : http://localhost:5173
- Backend : http://localhost:3000

## 7. Dépôt GitHub

https://github.com/Useynu/Plani-Formation
