import { Mode } from "../Enum/Mode.js";
import { Player } from "./Player.js";
import { Message } from "./Message.js";
import ws from "ws";
export class Lobby{
    nb_joueur: number;
    code_lobby: string;
    
    list_players: Player[];
    list_message: Message[];
    list_client: ws[];
    mode: Mode;
    timeBeforeStart: number;

    constructor(mode: Mode) {
        this.nb_joueur = 0;
        this.code_lobby = this.generateLobbyCode();
        this.list_players = [];
        this.list_message = [];
        this.mode = mode;
        this.timeBeforeStart = 30;  // Départ avec 5min = 300s
        this.list_client = [];
    }

    private generateLobbyCode(): string {
        const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        const twoDigits = Math.floor(10 + Math.random() * 90);
        const fourDigits = Math.floor(1000 + Math.random() * 9000);

        return `${letter}${twoDigits}-${fourDigits}`;
    }

    public addplayer(player: Player, client: ws){
        const index = this.list_players.indexOf(player);
        if (index !== -1){
            console.log("Bah chef t'es déjà présent")
            return;
        }

        this.list_players.push(player);
        this.list_client.push(client);
        this.nb_joueur += 1;
    }

    public deleteplayer(player: Player, client:ws){
        const index = this.list_players.indexOf(player);
        if (index !== -1){
            this.list_players.splice(index, 1);
            this.nb_joueur -= 1;
        }

        const indexCLient = this.list_client.indexOf(client);
        if (index !== -1){
            this.list_client.splice(indexCLient, 1);
        }
    }

    public resetLobby(){
        this.list_client = [];
        this.list_message = [];
        this.list_players = [];
    }

    public resetTimer(){
        this.timeBeforeStart = 30;
    }
}