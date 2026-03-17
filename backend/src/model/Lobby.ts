import { Mode } from "../Enum/Mode.js";

export class Lobby{
    nb_joueur: number;
    code_lobby: string;
    
    list_players: string[];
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

    public addplayer(id_player: string){
        this.list_players.push(id_player);
    }

    public deleteplayer(id_player: string){
        const index = this.list_players.indexOf(id_player);
        if (index !== -1){
            this.list_players.splice(index, 1);
        }
    }
}