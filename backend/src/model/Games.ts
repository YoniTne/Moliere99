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
        const result: any[] = await res.json();
        // Tirage au hasard : l'API renvoie toujours les phrases dans le même ordre
        const picked = result
          .filter((s) => s.content)
          .map((s) => ({ s, r: Math.random() }))
          .sort((a, b) => a.r - b.r)
          .slice(0, numberSentences);
        this.list_sentences = picked.map(
          ({ s }, i) =>
            new Sentences(s.id, s.content, s.category, s.difficulty, i + 1),
        );
        // Les réponses doivent être chargées avant la première proposition
        await Promise.all(this.list_sentences.map((s) => s.get_reponse()));
      } else {
        console.error(`Chargement des phrases impossible: ${res.status}`);
      }
      return this.list_sentences;
    } catch (error) {
      console.error("Chargement des phrases impossible:", error);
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
      // Moyenne calculée une fois, avant les gains : le résultat ne dépend plus de l'ordre des joueurs
      const eloAverage =
        this.list_players.reduce((sum, p) => sum + p.elo, 0) /
        this.list_players.length;
      for (const player of this.list_players) {
        player.updateXpElo(this.list_players.length, eloAverage);
        player.saveHistory(this.id, player.id);
        player.updateUserStats(player.id);
      }
    }
    return ended;
  }

  public updateRanking() {
    // À égalité de points, le plus rapide passe devant (sinon l'ordre d'arrivée au lobby décidait)
    this.list_players.sort((a, b) => b.points - a.points || a.avgTime - b.avgTime);

    this.list_players.forEach((player, idx) => {
      player.rank = idx + 1;
    });
  }
}
