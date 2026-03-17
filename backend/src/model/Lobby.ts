import { Mode } from "../Enum/Mode.js";
import { Player } from "./Player.js";
import { Message } from "./Message.js";

export class Lobby{
    nb_joueur: number;
    code_lobby: string;
    
    list_players: Player[];
    list_message: Message[];
    mode: Mode;
    timeBeforeStart: number;

    constructor(mode: Mode) {
        this.nb_joueur = 0;
        this.code_lobby = this.generateLobbyCode();
        this.list_players = [];
        this.list_message = [];
        this.mode = mode;
        this.timeBeforeStart = 300;  // Départ avec 5min = 300s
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