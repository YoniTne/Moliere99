import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Games } from "./model/Games.js";
import { Mode } from "./Enum/Mode.js";
import { Message } from "./model/Message.js";
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';
import ws from "ws";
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
	[lobby1, lobby2].forEach(lobby => {
		if (lobby.timeBeforeStart > 0) {
			lobby.timeBeforeStart--;
		}
	});
}

const wss = new WebSocketServer({ port: 6544 });

function broadcastLobbyUpdate(lobby: Lobby) {
  const data = JSON.stringify({ type: 'lobby_update', lobby });
  if (lobby.list_client.length <= 1){
    lobby.resetTimer();
  }

  lobby.list_client.forEach((client: ws) => {
    if (client.readyState === 1) {
      client.send(data);
    }
    if (lobby.timeBeforeStart <= 0){
      const game: Games = new Games(lobby.mode, lobby.list_players, lobby.list_client);
      list_game.push(game);

      client.send(JSON.stringify({ type: 'game_load', game: game }));
    }
  });
  if (lobby.timeBeforeStart <= 0){
    lobby1 = new Lobby(Mode.BATTLE_ROYALE);
  }
}

setInterval(() => {
  broadcastLobbyUpdate(lobby1);
  broadcastLobbyUpdate(lobby2);
}, 1000);

wss.on('connection', ws => {
  const client: ws = ws
  ws.on('message', (event) => {
    const data = JSON.parse(event.toString());
    

    if (data.type === "connect_lobby" && data.user){
      
      const player = lobby1.list_players.find(p => p.id === data.user.id);

      if (player === undefined){
        const new_player = new Player(data.user.id, data.user.name);
        lobby1.addplayer(new_player, client);
      }
      
    }

    if (data.type === "exit_lobby" && data.user){

      const player = lobby1.list_players.find(p => p.id === data.user.id);

      if (player){

        lobby1.deleteplayer(player, client);
      }

    }

    if (data.type === "sendmessage" && data.user && data.message){
      console.log("Message bien reçu : ");
      const new_message = new Message(data.message, data.user.id, data.user.name);
      lobby1.list_message.push(new_message);
    }

  });

  ws.send(JSON.stringify({ type: 'lobby_update', lobby: lobby1 }));
});



console.log("Le serveur est lancée...")