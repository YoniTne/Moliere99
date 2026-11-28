# Modèle de la base de données

Voici le schéma de la base de données utilisée par l'application :

![Schéma de la base](../assets/schema_bdd.png)

## Description des tables principales

**user**
- id : identifiant unique
- name : nom d'utilisateur
- email : adresse email
- emailVerified : vérification de l'email (bool)
- avatarId : identifiant de l'avatar
- image : image de profil
- createdAt : date de création
- updatedAt : date de mise à jour
- lastConnection : dernière connexion

**account**
- id : identifiant unique
- userId : identifiant de l'utilisateur
- providerId : identifiant du fournisseur d'authentification
- accountId : identifiant du compte
- password : mot de passe
- scope : portée des permissions
- idToken : token d'identification
- accessToken : token d'accès
- refreshToken : token de rafraîchissement
- accessTokenExpiresAt : expiration du token d'accès
- refreshTokenExpiresAt : expiration du token de rafraîchissement
- createdAt : date de création
- updatedAt : date de mise à jour

**session**
- id : identifiant unique
- userId : identifiant de l'utilisateur
- userAgent : agent utilisateur
- ipAddress : adresse IP
- token : token de session
- createdAt : date de création
- updatedAt : date de mise à jour
- expiresAt : date d'expiration

**verification**
- id : identifiant unique
- identifier : identifiant de vérification
- value : valeur de vérification
- createdAt : date de création
- updatedAt : date de mise à jour
- expiresAt : date d'expiration

**player_stats**
- idUser : identifiant du joueur
- experience : expérience totale du joueur
- elo : score pour le matchmaking
- timePlayed : temps total joué
- wins : nombre de victoires
- gamesPlayed : nombre de parties jouées
- wordsPerMin : moyenne de mots par minute
- correctSentencesTot : total de phrases corrigées correctement

**game_history**
- id : identifiant de la partie
- gameId : identifiant de la partie associée
- userId : identifiant du joueur
- rank : classement du joueur à la fin
- eloGained : elo gagné
- correctSentences : phrases corrigées correctement
- experienceGained : expérience gagnée
- wordsPerMin : WPM pendant la partie

**games**
- id : identifiant unique
- mode : type de partie (BATTLEROYAL ou ENDURANCE)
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

**lessons** (mode Apprendre)
- id : identifiant lisible (ex. « a-a »)
- position : ordre de déblocage
- title : titre de la leçon
- icon : icône Material Symbols
- rule : énoncé de la règle
- tip : astuce
- examples : exemples (liste)

**lesson_exercises**
- id : identifiant unique
- lessonId : leçon associée
- position : ordre dans la leçon
- sentence : phrase à trou (« ___ » marque le trou)
- choices : propositions (liste)
- answer : bonne proposition
- explanation : explication affichée après la réponse

**lesson_progress**
- userId : identifiant du joueur
- lessonId : leçon réussie
- completedAt : date de réussite
