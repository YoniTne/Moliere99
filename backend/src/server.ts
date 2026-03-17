import { Lobby } from "./model/Lobby.js";
import { Player } from "./model/Player.js";
import { Mode } from "./Enum/Mode.js";

// Pour le moment un lobby BattleRoyale et un endurace (meme si non fonctionnel)
export const lobby1 = new Lobby(Mode.BATTLE_ROYALE);
export const lobby2 = new Lobby(Mode.ENDURANCE);

export var list_player: Player[]; // Liste des joueurs connectés sur le serveur

