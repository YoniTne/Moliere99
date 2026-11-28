import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Games } from "./model/Games.js";
import { Mode } from "./Enum/Mode.js";
import { Message } from "./model/Message.js";
import { WebSocketServer } from "ws";
import ws from "ws";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth.js";
// Un lobby ouvert par mode de jeu
const lobbies: Record<Mode, Lobby> = {
  [Mode.BATTLE_ROYALE]: new Lobby(Mode.BATTLE_ROYALE),
  [Mode.ENDURANCE]: new Lobby(Mode.ENDURANCE),
};

function findLobby(client: ws) {
  return Object.values(lobbies).find((l) => l.list_players.some((p) => p.client === client));
}

const list_game: Games[] = [];

const wss = new WebSocketServer({
  port: 6544,
  // 16 Ko par message (100 Mo par défaut) : largement assez pour une réponse ou un message de chat
  maxPayload: 16 * 1024,
  // Refuse la connexion sans session : le navigateur envoie le cookie better-auth (même hôte)
  verifyClient: (info, done) => {
    auth.api
      .getSession({ headers: fromNodeHeaders(info.req.headers) })
      .then((session) => {
        (info.req as any).user = session?.user;
        done(!!session);
      })
      .catch(() => done(false));
  },
});

async function broadcastLobbyUpdate(mode: Mode) {
  const lobby = lobbies[mode];
  // Le compte à rebours n'avance qu'à partir de 2 joueurs
  if (lobby.list_players.length <= 1) {
    lobby.resetTimer();
  }

  if (lobby.timeBeforeStart > 0) {
    broadcast(lobby.list_players, { type: "lobby_update", lobby });
    return;
  }

  // Nouveau lobby tout de suite : personne n'entre ni ne sort de la partie pendant sa création
  lobbies[mode] = new Lobby(mode);
  const game = new Games(lobby.mode, [...lobby.list_players], lobby.code_lobby);
  // Enregistrée tout de suite : un joueur qui ferme l'onglet pendant la création est bien vu
  list_game.push(game);
  const responseGame = await createGame(mode === Mode.ENDURANCE ? "ENDURANCE" : "BATTLEROYAL", game.list_players.length);
  game.id = responseGame?.id ?? null;
  await Promise.all([
    game.load_Sentences(),
    ...game.list_players.map((p) => p.loadElo()),
  ]);
  game.startGame();
  // Les joueurs ne sont envoyés vers la partie qu'une fois qu'elle est prête
  broadcast(game.list_players, { type: "game_load", game });
}

// Chaque seconde : décompte de chaque lobby puis envoi de son état
setInterval(() => {
  for (const mode of Object.values(Mode)) {
    if (lobbies[mode].timeBeforeStart > 0) {
      lobbies[mode].timeBeforeStart--;
    }
    broadcastLobbyUpdate(mode).catch(console.error);
  }
}, 1000);

async function createGame(mode: "ENDURANCE" | "BATTLEROYAL", nbPlayer: number) {
  try {
    const response = await fetch(`${process.env.PRIVATE_API_URL || "http://localhost:7654"}/create_game`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ mode, nbPlayer }),
    });

    if (!response.ok) {
      throw new Error(`Erreur ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Erreur:", error);
  }
}

// Envoie le même message à tous les joueurs connectés (sérialisé une seule fois)
function broadcast(players: Player[], message: object) {
  const data = JSON.stringify(message);
  for (const player of players) {
    if (player.client.readyState === ws.OPEN) {
      player.client.send(data);
    }
  }
}

// Le joueur a fini ou est parti : la partie se termine quand tout le monde a fini
function finishPlayer(game: Games, player: Player) {
  if (player.finish) return;
  player.finish = true;
  const ended = game.endGame();
  broadcast(game.list_players, {
    type: "update_score",
    list_players: game.list_players,
    gamestate: ended,
  });
  if (ended) {
    // Gardée 1 min pour les pages de résultats qui se connectent après la fin
    setTimeout(() => {
      const index = list_game.indexOf(game);
      if (index !== -1) {
        list_game.splice(index, 1);
      }
    }, 60_000);
  }
}

function send(player: Player, message: object) {
  if (player.client.readyState === ws.OPEN) {
    player.client.send(JSON.stringify(message));
  }
}

// Réponse d'un joueur, envoyée par lui ou forcée par le serveur quand le temps est écoulé
function handleAnswer(game: Games, player: Player, answer: string) {
  if (player.finish) return;
  const attack = game.submitAnswer(player, answer);
  if (attack) {
    send(attack.target, { type: "attack", from: player.name, effect: attack.effect });
  }

  broadcast(game.list_players, {
    type: "update_score",
    list_players: game.list_players,
  });

  if (player.state === "normal") {
    const index = game.list_sentences.findIndex(
      (s) => s.numberSentences === player.currentSentence?.numberSentences,
    );
    const new_sentences = game.list_sentences[index + 1];
    if (new_sentences) {
      player.changecurrentSentence(new_sentences);
      send(player, { type: "new_sentences", sentences: player.currentSentence });
    } else {
      // Plus de phrases : le joueur sort avec son score
      finishPlayer(game, player);
      send(player, { type: "classement_game", result_player: player, result_game: game });
    }
  }

  settlePlayers(game);
  send(player, { type: "game_update", game });
}

// Éliminés et vainqueur sortent de la partie : le joueur qui répond, sa cible ou le dernier survivant
function settlePlayers(game: Games) {
  for (const p of game.list_players) {
    if (!p.finish && p.state !== "normal") {
      finishPlayer(game, p);
      send(p, { type: "classement_game", result_player: p, result_game: game });
    }
  }
}

// Temps de réponse côté serveur : sans lui, un joueur qui ne répond plus bloquait la fin de partie
const ANSWER_TIME_MS = 30_000;
const LATENCY_GRACE_MS = 3_000; // le navigateur envoie lui-même sa réponse à 30 s
setInterval(() => {
  for (const game of list_game) {
    for (const player of game.list_players) {
      if (!player.finish && player.timeOnSentence() > ANSWER_TIME_MS + LATENCY_GRACE_MS) {
        handleAnswer(game, player, " ");
      }
    }
  }
}, 1000);

// Gestion de la connexion WebSocket
wss.on("connection", (ws, request) => {

  const client: ws = ws;
  // Utilisateur de la session (vérifiée dans verifyClient), jamais celui envoyé par le client
  const user: { id: string; name: string } = (request as any).user;

  // Sans écouteur "error", une trame invalide fait planter tout le processus
  ws.on("error", console.error);

  ws.on("close", () => {
    const lobby = findLobby(client);
    const lobbyPlayer = lobby?.list_players.find((p) => p.client === client);
    if (lobby && lobbyPlayer) {
      lobby.deleteplayer(lobbyPlayer);
    }

    const game = list_game.find((g) => g.list_players.some((p) => p.client === client));
    const player = game?.list_players.find((p) => p.client === client);
    if (game && player) {
      // 15 s de grâce : passage du lobby à la partie, ou page rafraîchie
      setTimeout(() => {
        if (player.client !== client || player.finish) return;
        console.log("Un joueur a quitté la game");
        game.eliminate(player);
        settlePlayers(game);
      }, 15_000);
    }
  });

  ws.on("message", (event) => {
    // Un message invalide ne doit jamais faire tomber le serveur
    try {
      const data = JSON.parse(event.toString());


      if (data.type === "connect_lobby") {
        // Mode inconnu ou absent : Battle Royale, comme avant
        const mode = Object.values(Mode).includes(data.mode) ? (data.mode as Mode) : Mode.BATTLE_ROYALE;
        const lobby = lobbies[mode];
        // Un joueur n'attend que dans un lobby à la fois
        for (const other of Object.values(lobbies)) {
          const old = other.list_players.find((p) => p.id === user.id);
          if (other !== lobby && old) other.deleteplayer(old);
        }
        const player = lobby.list_players.find((p) => p.id === user.id);
        if (player === undefined) {
          const new_player = new Player(user.id, user.name, client);
          lobby.addplayer(new_player);
        }
        ws.send(JSON.stringify({ type: "lobby_update", lobby }));
      }

      if (data.type === "exit_lobby") {
        for (const lobby of Object.values(lobbies)) {
          const player = lobby.list_players.find((p) => p.id === user.id);
          if (player) {
            lobby.deleteplayer(player);
          }
        }
      }

      const chatLobby = findLobby(client);
      if (data.type === "sendmessage" && chatLobby && typeof data.message === "string" && data.message) {
        const new_message = new Message(
          data.message.slice(0, 300),
          user.id,
          user.name,
        );
        chatLobby.list_message.push(new_message);
        // Le chat est renvoyé à tout le lobby chaque seconde : on ne garde que les 50 derniers
        chatLobby.list_message = chatLobby.list_message.slice(-50);
        ws.send(JSON.stringify({ type: "lobby_update", lobby: chatLobby }));
      }

      if (data.type === "connect_game" && data.gameId) {
        const game = list_game.find((p) => p.codeId === data.gameId);
        if (game) {
          const player = game.list_players.find((p) => p.id === user.id);
          if (player) {
            player.client = client;
            ws.send(
              JSON.stringify({
                type: "new_sentences",
                sentences: player.currentSentence,
              }),
            );
          }
          ws.send(JSON.stringify({ type: "game_update", game: game }));
        }
      }

      // La page de résultats s'abonne aux scores et reçoit l'état actuel de la partie
      if (data.type === "connect_classement" && data.gameId) {
        const game = list_game.find((p) => p.codeId === data.gameId);
        const player = game?.list_players.find((p) => p.id === user.id);
        if (game && player) {
          player.client = client;
          ws.send(
            JSON.stringify({
              type: "update_score",
              list_players: game.list_players,
              gamestate: game.ended,
            }),
          );
        }
      }

      if (
        data.type === "reponse_sentences" &&
        data.gameId &&
        typeof data.answer === "string" &&
        data.answer
      ) {
        const game = list_game.find((p) => p.codeId === data.gameId);
        const player = game?.list_players.find((p) => p.id === user.id);
        // Réponse à une autre phrase (arrivée après le temps écoulé) : ignorée
        if (
          game &&
          player &&
          (data.sentence === undefined ||
            data.sentence === player.currentSentence?.numberSentences)
        ) {
          player.client = client;
          handleAnswer(game, player, data.answer);
        }
      }
    } catch (error) {
      console.error("Message WebSocket invalide :", error);
    }
  });
});

console.log("Le serveur est lancée...");
