import { Mode } from "../Enum/Mode.js";
import { Sentences } from "./Sentences.js";
import { Player } from "./Player.js";
import ws from "ws";

export class Games{

    nb_players: number;
    mode: Mode;

    list_players: Player[];
    list_sentences: Sentences[]; // A voir si on charge seulement les questions changer en string
    list_client: ws[];

    constructor(mode: Mode, list_player: Player[], list_client: ws[]){
        this.list_players = list_player;
        this.mode = mode;
        this.nb_players = list_player.length;
        this.list_sentences = [];
        this.list_client = list_client;
    }

    private load_Sentences(): Sentences[]{

        const sentences1 = new Sentences("Test", "test", "test", "coucou", "pourquoi pas");
        this.list_sentences.push(sentences1);

        return this.list_sentences;
    }
}