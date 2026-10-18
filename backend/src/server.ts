import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Games } from "./model/Games.js";
import { Mode } from "./Enum/Mode.js";
import { Message } from "./model/Message.js";
import { WebSocketServer } from "ws";
import type { WebSocket } from "ws";
import ws from "ws";
import { string } from "better-auth";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth.js";
// Pour le moment un lobby BattleRoyale et un endurace (meme si non fonctionnel)

export let lobby1 = new Lobby(Mode.BATTLE_ROYALE);
export let lobby2 = new Lobby(Mode.ENDURANCE);

const list_game: Games[] = [];
// Lancer le décrément automatique du timer pour chaque lobby
setInterval(() => {
  decrementLobbyTimers();
}, 1000); // décrémente chaque seconde

export var list_players: Player[] = []; // Liste des joueurs connectés sur le serveur

// Fonction pour décrémenter le timer des lobbys
export function decrementLobbyTimers() {
  [lobby1, lobby2].forEach((lobby) => {
    if (lobby.timeBeforeStart > 0) {
      lobby.timeBeforeStart--;
    }
  });
}

const wss = new WebSocketServer({
  port: 6544,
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

async function broadcastLobbyUpdate(lobby: Lobby) {
  const data = JSON.stringify({ type: "lobby_update", lobby });

  if (lobby.timeBeforeStart <= 0) {
    const game: Games = new Games(
      lobby.mode,
      lobby.list_players,
      lobby.code_lobby,
    );
    list_game.push(game);
    const responseGame = await createGame(
      "BATTLEROYAL",
      game.list_players.length,
    );
    game.id = responseGame?.id ?? null;

    for (const player of lobby.list_players) {
      let client: ws = player.client;
      if (client.readyState === 1) {
        client.send(JSON.stringify({ type: "game_load", game: game }));
      }
    }
    await game.load_Sentences();
    game.startGame(); // A deplacer après lorsque tous les joueurs sont dans la game, je pense changer la méthode pour deplacer les joueurs
    // Ajouter une liste penddingPlayer ou on attends tous les joueurs qui doivent être dans la game
    // Dès que le serveur reçoie connect_game => ajout dans game.list_player et mettre un temps max d'attente (3s)
  } else {
    for (const player of lobby.list_players) {
      let client: ws = player.client;
      if (client.readyState === 1) {
        client.send(data);
      }
    }
  }

  if (lobby.list_players.length <= 1) {
    lobby.resetTimer();
  }

  if (lobby.timeBeforeStart <= 0) {
    lobby1 = new Lobby(Mode.BATTLE_ROYALE);
  }
}
setInterval(() => {
  (async () => {
    await broadcastLobbyUpdate(lobby1);
    await broadcastLobbyUpdate(lobby2);
  })().catch(console.error);
}, 1000);

async function createGame(mode: "ENDURANCE" | "BATTLEROYAL", nbPlayer: number) {
  try {
    const response = await fetch("http://localhost:7654/create_game", {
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

// Gestion de la connexion WebSocket
wss.on("connection", (ws, request) => {

  const client: ws = ws;
  // Utilisateur de la session (vérifiée dans verifyClient), jamais celui envoyé par le client
  const user: { id: string; name: string } = (request as any).user;
  // Ajout d'un champ context pour chaque socket
  (ws as any)._context = null;

  // Sans écouteur "error", une trame invalide fait planter tout le processus
  ws.on("error", console.error);

  ws.on("close", () => {
    // Utilise le contexte stocké sur la socket
    if ((ws as any)._context === "game") {
      console.log("Un joueur a quitté la game (context)");
      const game = list_game.find(g =>
        g.list_players.some(p => p.client === client)
      );
      if (game) {
        const player = game.list_players.find(p => p.client === client);
        if (player) {
          player.finish = true;
          game.list_players.forEach(p => {
            if (p.client.readyState === ws.OPEN) {
              p.client.send(JSON.stringify({
                type: "update_score",
                list_players: game.list_players
              }));
            }
          });
        }
      }
    } else if ((ws as any)._context === "lobby") {
      const player = lobby1.list_players.find((p) => p.client === client);
      if (player) {
        lobby1.deleteplayer(player, client);
      }
    }
  });

  ws.on("message", (event) => {
    // Un message invalide ne doit jamais faire tomber le serveur
    try {
      const data = JSON.parse(event.toString());


      if (data.type === "connect_lobby") {
        // Associe le contexte "lobby" à la socket
        (ws as any)._context = "lobby";
        const player = lobby1.list_players.find((p) => p.id === user.id);
        if (player === undefined) {
          const new_player = new Player(user.id, user.name, client);
          lobby1.addplayer(new_player, client);
        }
        ws.send(JSON.stringify({ type: "lobby_update", lobby: lobby1 }));
      }

      if (data.type === "exit_lobby") {
        const player = lobby1.list_players.find((p) => p.id === user.id);
        if (player) {
          lobby1.deleteplayer(player, client);
        }
      }

      if (data.type === "sendmessage" && typeof data.message === "string" && data.message) {
        const new_message = new Message(
          data.message,
          user.id,
          user.name,
        );
        lobby1.list_message.push(new_message);
        ws.send(JSON.stringify({ type: "lobby_update", lobby: lobby1 }));
      }

      if (data.type === "connect_game" && data.gameId) {
        // Associe le contexte "game" à la socket
        (ws as any)._context = "game";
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
          try{
            ws.send(JSON.stringify({ type: "game_update", game: game }));
          }
          catch (error){
            console.log("Erreur game update", error);
          }
        }
      }

      // Gestion du signal de sortie explicite du joueur
      if (data.type === "exit_game" && data.gameId) {
        console.log("test");
        const game = list_game.find((g) => g.codeId === data.gameId);
        if (game) {
          const player = game.list_players.find((p) => p.id === user.id);
          if (player) {
            player.state = "eliminated";
            player.finish = true;
            game.list_players.forEach(p => {
              if (p.client.readyState === ws.OPEN) {
                p.client.send(JSON.stringify({
                  type: "update_score",
                  list_players: game.list_players
                }));
              }
            });
          }
        }
      }

      if (data.type === "connect_classement" && data.gameId) {
        const game = list_game.find((p) => p.codeId === data.gameId);
        if (game) {
          const player = game.list_players.find((p) => p.id === user.id);
          if (player) {
            player.client = client;
            player.finish = true;
            const endend = game.endGame();

            for (const player of game.list_players) {
              if (player.client.readyState === ws.OPEN) {

                player.client.send(
                  JSON.stringify({
                    type: "update_score",
                    list_players: game.list_players,
                    gamestate: endend
                  }),
                );
              }
            }

            if (endend){
              const index = list_game.indexOf(game);
              if (index !== -1) {
                list_game.splice(index, 1);
              }
            }
          }
        }
      }

      if (
        data.type === "reponse_sentences" &&
        data.gameId &&
        typeof data.answer === "string" &&
        data.answer &&
        data.timeSpend
      ) {
        const game = list_game.find((p) => p.codeId === data.gameId);
        if (game) {
          const player = game.list_players.find((p) => p.id === user.id);
          if (player) {
            player.client = client;

            player.addSubmit(data.answer, data.timeSpend);
            game.updateRanking();

            for (const player of game.list_players) {
              if (player.client.readyState === ws.OPEN) {
                player.client.send(
                  JSON.stringify({
                    type: "update_score",
                    list_players: game.list_players,
                  }),
                );
              }
            }
            let IdcurrentSentencesPlayer: number = game.list_sentences.findIndex(
              (s) =>
                s.numberSentences === player.currentSentence?.numberSentences,
            );

            IdcurrentSentencesPlayer = IdcurrentSentencesPlayer + 1;
            const new_sentences = game.list_sentences[IdcurrentSentencesPlayer];

            if (IdcurrentSentencesPlayer >= game.list_sentences.length) {
              ws.send(
                JSON.stringify({
                  type: "classement_game",
                  result_player: player,
                  result_game: game,
                }),
              );
            }

            if (new_sentences) {
              player.changecurrentSentence(new_sentences);
              ws.send(
                JSON.stringify({
                  type: "new_sentences",
                  sentences: player.currentSentence,
                }),
              );
            }
          }

          ws.send(JSON.stringify({ type: "game_update", game: game }));
        }
      }
    } catch (error) {
      console.error("Message WebSocket invalide :", error);
    }
  });
});

console.log("Le serveur est lancée...");
