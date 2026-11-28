# Moliere⁹⁹

> **Le premier Battle Royale orthographique multijoueur.**
> _Quand la tension de Tetris 99 rencontre l'exigence du Projet Voltaire._

![Status](https://img.shields.io/badge/Status-En%20Développement-yellow)
![License](https://img.shields.io/badge/License-Tous%20droits%20réservés-red)

## Le Concept

**99 joueurs. 1 seul survivant.**

Les joueurs reçoivent la même phrase truffée de fautes et doivent la réécrire correctement en moins de 30 secondes.

- ✅ **Répondez juste** pour attaquer un adversaire : sa phrase devient floue ou ses lettres se mélangent.
- ❌ **Faites une faute** (ou laissez filer le temps) et votre jauge de danger se remplit.
- 💀 **Game Over** quand la jauge atteint 100 %.

Le but ? Être le dernier debout (Top 1) tout en maîtrisant la langue française.

---

## Les Modes

### ⚔️ Battle Royale

| Événement                     | Effet                                                     |
| :---------------------------- | :-------------------------------------------------------- |
| Faute ou temps écoulé (30 s)  | +25 % sur sa jauge (4 fautes = éliminé)                   |
| Bonne réponse                 | +20 points, −10 % sur sa jauge                            |
| Attaque reçue                 | +15 % sur sa jauge, phrase floue ou mélangée pendant 4 s |
| Jauge à 100 %                 | Éliminé                                                   |

Les phrases vont de la plus facile à la plus difficile : la partie s'accélère. Le dernier joueur en jeu gagne, les autres sont classés du dernier éliminé au premier.

### ⏱️ Endurance

Une série de phrases à la difficulté croissante, avec **3 vies**. Chaque faute ou temps écoulé coûte une vie. Classement aux points, et l'**XP est multipliée par 1,5**.

### 📚 Apprendre

Un parcours de leçons de grammaire façon Duolingo (a/à, et/est, son/sont, accord du participe passé, subjonctif…) :

1. Une fiche avec la règle, une astuce et des exemples.
2. Cinq phrases à trous, avec 3 vies. Une question ratée revient à la fin.
3. La leçon réussie débloque la suivante. La progression est enregistrée sur le compte.

### 🏆 Progression

Chaque partie classée met à jour l'**Elo**, l'**XP**, les victoires et les mots par minute du joueur. Le classement général et la page de profil les affichent.

---

## Stack Technique

| Zone                | Technologie                                                                                                             | Rôle                                                                 |
| :------------------ | :---------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| **Frontend**        | ![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat&logo=astro&logoColor=white) **Astro**                     | Framework principal, Routing, Performance                            |
| **Interactif**      | ![Vue](https://img.shields.io/badge/Vue.js-35495E?style=flat&logo=vuedotjs&logoColor=4FC08D) **Vue 3**                  | Interface de jeu, Composants réactifs                                |
| **Style**           | ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white) **Tailwind** | Design responsive et rapide                                          |
| **Backend**         | ![Fastify](https://img.shields.io/badge/Fastify-000000?style=flat&logo=fastify&logoColor=white) **Fastify**             | API REST & Serveur WebSocket                                         |
| **Authentification** | **Better Auth**                                                                                                        | Comptes e-mail / mot de passe, sessions                              |
| **Base de Données** | ![Postgres](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white) **PostgreSQL**   | [Stockage persistant (Utilisateurs, Parties, Leçons)](./backend/DATABASE.md) |
| **ORM**             | ![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=flat&logo=Prisma&logoColor=white) **Prisma**                 | Schéma de la BDD et accès aux données                                |

### Architecture

Le backend tourne en trois processus :

| Processus        | Port   | Rôle                                                                      |
| :--------------- | :----- | :------------------------------------------------------------------------ |
| `API_PUBLIC.ts`  | `6543` | API REST appelée par le navigateur (auth, stats, classement, leçons)      |
| `server.ts`      | `6544` | Serveur WebSocket : lobbies, parties, réponses, attaques                  |
| `API_SECRET.ts`  | `7654` | API interne (création de partie, résultats, réponses), joignable seulement en local |

L'état des lobbies et des parties en cours est en mémoire dans `server.ts`. Les résultats sont enregistrés en base à la fin de chaque partie.

---

## Lancer le projet

Prérequis : **Docker** et **Docker Compose**.

1. Créer un fichier `.env` à la racine :

   ```env
   POSTGRES_USER=moliere
   POSTGRES_PASSWORD=un_mot_de_passe
   POSTGRES_DB=moliere99
   BETTER_AUTH_SECRET=une_longue_chaine_aleatoire   # openssl rand -hex 32
   ```

2. Démarrer les services :

   ```bash
   docker compose up -d --build
   ```

   Le schéma de la base est appliqué automatiquement au démarrage du backend (`prisma db push`).

3. Remplir la base (phrases et leçons), à refaire après un ajout de contenu :

   ```bash
   docker compose exec backend npm run seed
   ```

| Service       | Adresse                                          |
| :------------ | :----------------------------------------------- |
| Site          | [http://localhost:4321](http://localhost:4321)   |
| API           | [http://localhost:6543](http://localhost:6543)   |
| WebSocket     | `ws://localhost:6544`                            |
| Prisma Studio | [http://localhost:51212](http://localhost:51212) |

> ⚠️ Le `docker-compose.yml` est une configuration de **développement** (rechargement à chaud, Prisma Studio sans mot de passe). Il n'est pas prévu pour une mise en ligne publique.

### Tests

```bash
docker compose exec backend npm test
```

Vérification des types du frontend, dans un conteneur à part pour ne pas perturber le serveur de dev :

```bash
docker compose run --rm frontend npx astro check
```

---

## Structure

```
backend/
  prisma/        schéma, seed.ts (phrases) et lessons.ts (leçons)
  src/
    API_PUBLIC.ts, API_SECRET.ts, server.ts, auth.ts
    model/       Games, Lobby, Player, Sentences, Message (+ tests)
    Enum/        Mode (Battle royale, Endurance)
frontend/
  src/
    pages/       une page Astro par route (/gamemode, /lobby, /game, /apprendre, …)
    components/  composants Vue (LobbyView, GameView, LearnView, ClassementBoard, …)
```

Ajouter une leçon : une entrée dans `backend/prisma/lessons.ts`, puis relancer le seed.

---

## L'Équipe

Projet réalisé par une équipe d'étudiants :

- **Yoni Taine**
- **Thomas Cousiney**
- **Eliot Hauet**
