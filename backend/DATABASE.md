# Modèle de la base de données

Voici le schéma de la base de données utilisée par l'application :

![Schéma de la base](../assets/schema_bdd.png)

## Description des tables principales

**user_account**
- id : identifiant unique
- username : nom d'utilisateur
- email : pour la vérification du compte
- password : mot de passe
- createdAt : date de création
- lastConnection : dernière connexion
- AvatarId : identifiant de l'avatar (PNG)

**player_stats**
- experience : expérience totale du joueur
- elo : score pour le matchmaking
- timePlayed : temps total joué
- wins : nombre de victoires
- gamesPlayed : nombre de parties jouées
- wordsPerMin : moyenne de mots par minute

**game_history**
- id : identifiant de la partie
- rank : classement du joueur à la fin
- eloGained : elo gagné
- correctSentences : phrases corrigées correctement
- experienceGained : expérience gagnée
- userId : identifiant du joueur
- wordsPerMin : WPM pendant la partie

**game**
- id : identifiant unique
- mode : type de partie (battleRoyale, endurance, ...)
- nbPlayer : nombre de joueurs
- startedAt : début de la partie
- endedAt : fin de la partie

**sentences**
- id : identifiant de la phrase
- content : la phrase à corriger
- answer : la bonne phrase
- difficulty : difficulté (int)
- category : catégorie (grammaire, vocabulaire, ...)
- explanation : explication (mode entraînement)
