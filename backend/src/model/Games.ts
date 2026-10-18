import { Mode } from "../Enum/Mode.js";
import { Sentences } from "./Sentences.js";
import { Player } from "./Player.js";
import { diff } from "util";
import { string } from "better-auth";
import ws from "ws";

export class Games {
  id: number | null = null;
  ended = false;
  nb_players: number;
  mode: Mode;
  codeId: string;
  list_players: Player[];
  list_sentences: Sentences[]; // A voir si on charge seulement les questions changer en string

  constructor(mode: Mode, list_player: Player[], codeId: string) {
    this.list_players = list_player;
    this.mode = mode;
    this.nb_players = list_player.length;
    this.list_sentences = [];
    this.codeId = codeId;
  }

  public async load_Sentences(
    numberSentences: number = 20,
    difficulty: number = 2,
  ): Promise<Sentences[]> {
    try {
      const apiUrl = process.env.PUBLIC_API_URL || "http://localhost:6543";
      const res = await fetch(`${apiUrl}/sentences/${difficulty}`);

      if (res.ok) {
        const result = await res.json();
        let numberS = 1;
        result.forEach((Object: any) => {
          if (this.list_sentences.length >= numberSentences) {
            return this.list_sentences;
          }
          if (Object.content) {
            const sentence = new Sentences(
              Object.id,
              Object.content,
              Object.category,
              Object.difficulty,
              numberS,
            );
            this.list_sentences.push(sentence);
          }
          numberS += 1;
        });
        return this.list_sentences;
      }
      return this.list_sentences;
    } catch {
      return this.list_sentences;
    }
  }

  public startGame() {
    const firstSentences = this.list_sentences.at(0);
    if (firstSentences) {
      this.list_players.forEach((player: Player) => {
        player.changecurrentSentence(firstSentences);
      });
    }
  }

  public endGame() {
    // Une seule fin de partie : sinon les stats seraient enregistrées deux fois
    if (this.ended) return true;
    const ended = this.list_players.every((player) => player.finish === true);
    this.ended = ended;
    if (ended && this.id) {
      console.log("FIn de la game");
      for (const player of this.list_players) {
        player.updateXpElo(
          this.list_players.length,
          this.list_players.map((p) => p.elo).reduce((a, b) => a + b) /
            this.list_players.length,
        );
        player.saveHistory(this.id, player.id);
        player.updateUserStats(player.id);
      }
    }
    return ended;
  }

  public updateRanking() {
    this.list_players.sort((a, b) => b.points - a.points);

    this.list_players.forEach((player, idx) => {
      player.rank = idx + 1;
    });
  }
}
