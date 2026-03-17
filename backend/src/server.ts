import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Mode } from "./Enum/Mode.js";
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';

// Pour le moment un lobby BattleRoyale et un endurace (meme si non fonctionnel)

export const lobby1 = new Lobby(Mode.BATTLE_ROYALE);
export const lobby2 = new Lobby(Mode.ENDURANCE);

// Lancer le décrément automatique du timer pour chaque lobby
setInterval(() => {
	decrementLobbyTimers();
}, 1000); // décrémente chaque seconde


export var list_player: Player[]; // Liste des joueurs connectés sur le serveur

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
  ws.send(JSON.stringify({ type: 'lobby_update', lobby: lobby1 }));
});


console.log("Le serveur est lancée...")