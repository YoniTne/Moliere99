import { Mode } from "../Enum/Mode.js";
import { Sentences } from "./Sentences.js";

export class Games{

    nb_players: number;
    mode: Mode;

    list_players: string[];
    list_sentences: Sentences[]; // A voir si on charge seulement les questions changer en string
    
    constructor(mode: Mode, list_player: string[]){
        this.list_players = list_player;
        this.mode = mode;
        this.nb_players = list_player.length;
        this.list_sentences = this.load_Sentences()
    }

    private load_Sentences(): Sentences[]{

        const sentences1 = new Sentences("Test", "test", "test", "coucou", "pourquoi pas");
        this.list_sentences.push(sentences1);

        return this.list_sentences;
    }
}