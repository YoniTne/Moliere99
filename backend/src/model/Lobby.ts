import { Mode } from "../Enum/Mode.js";
import { Player } from "./Player.js";

export class Lobby{
    nb_joueur: number;
    code_lobby: string;
    
    list_players: Player[];     //Liste Player pour éviter trop d'appel à la BDD
    mode: Mode;
    timeBeforeStart: number;

    constructor(mode: Mode) {
        this.nb_joueur = 0;
        this.code_lobby = this.generateLobbyCode();
        this.list_players = [];
        this.mode = mode;
        this.timeBeforeStart = Date.now() + 5 * 60 * 1000;  // Départ avec 5min
    }

    private generateLobbyCode(): string {
        const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        const twoDigits = Math.floor(10 + Math.random() * 90);
        const fourDigits = Math.floor(1000 + Math.random() * 9000);

        return `${letter}${twoDigits}-${fourDigits}`;
    }

    public addplayer(player: Player){
        const index = this.list_players.indexOf(player);
        if (index !== -1){
            console.log("Bah chef t'es déjà présent")
            return;
        }

        this.list_players.push(player);
    }

    public deleteplayer(player: Player){
        const index = this.list_players.indexOf(player);
        if (index !== -1){
            this.list_players.splice(index, 1);
        }
    }
}