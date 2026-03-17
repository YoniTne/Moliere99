import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Mode } from "./Enum/Mode.js";
import { Message } from "./model/Message.js";
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';

// Pour le moment un lobby BattleRoyale et un endurace (meme si non fonctionnel)

export const lobby1 = new Lobby(Mode.BATTLE_ROYALE);
export const lobby2 = new Lobby(Mode.ENDURANCE);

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
  wss.clients.forEach((client: WebSocket) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

setInterval(() => {
  broadcastLobbyUpdate(lobby1);
  broadcastLobbyUpdate(lobby2);
}, 1000);

wss.on('connection', ws => {
  
  ws.on('message', (event) => {
    const data = JSON.parse(event.toString());
    

    if (data.type === "connect_lobby" && data.user){
      
      const player = lobby1.list_players.find(p => p.id === data.user.id);

      if (player === undefined){
        const new_player = new Player(data.user.id, data.user.name);
        lobby1.list_players.push(new_player);
        lobby1.nb_joueur += 1;
      }
      
    }

    if (data.type === "exit_lobby" && data.user){

      const player = lobby1.list_players.findIndex(p => p.id === data.user.id);

      if (player !== -1){

        lobby1.list_players.splice(player, 1);
        lobby1.nb_joueur -= 1;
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