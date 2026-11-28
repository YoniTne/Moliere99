import { Mode } from "../Enum/Mode.js";
import { Sentences } from "./Sentences.js";
import { Player } from "./Player.js";

// Battle Royale : 4 fautes d'affilée éliminent, une attaque vaut un peu moins qu'une faute
const GAUGE_MAX = 100;
const FAULT_GAUGE = 25;
const ATTACK_GAUGE = 15;
const CORRECT_RELIEF = 10; // une bonne réponse vide un peu sa propre jauge

export type Attack = { target: Player; effect: "blur" | "scramble" };

export class Games {
  id: number | null = null;
  ended = false;
  eliminations = 0;
  mode: Mode;
  codeId: string;
  list_players: Player[];
  list_sentences: Sentences[]; // A voir si on charge seulement les questions changer en string

  constructor(mode: Mode, list_player: Player[], codeId: string) {
    this.list_players = list_player;
    this.mode = mode;
    this.list_sentences = [];
    this.codeId = codeId;
  }

  public async load_Sentences(): Promise<Sentences[]> {
    try {
      const apiUrl = process.env.PUBLIC_API_URL || "http://localhost:6543";
      // Toutes les phrases, de la plus facile à la plus dure : la partie dure tant qu'il reste des joueurs
      const picked: any[] = [];

      for (const d of [1, 2, 3, 4, 5]) {
        const res = await fetch(`${apiUrl}/sentences/${d}`);
        if (!res.ok) {
          console.error(`Chargement des phrases impossible: ${res.status}`);
          continue;
        }
        const result: any[] = await res.json();
        // Tirage au hasard : l'API renvoie toujours les phrases dans le même ordre
        picked.push(
          ...result
            .filter((s) => s.content)
            .map((s) => ({ s, r: Math.random() }))
            .sort((a, b) => a.r - b.r)
            .map(({ s }) => s),
        );
      }

      this.list_sentences = picked.map(
        (s, i) => new Sentences(s.id, s.content, s.category, s.difficulty, i + 1),
      );
      // Les réponses doivent être chargées avant la première proposition
      await Promise.all(this.list_sentences.map((s) => s.get_reponse()));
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
        player.updateXpElo(
          this.list_players.length,
          eloAverage,
          this.mode === Mode.ENDURANCE ? 1.5 : 1,
        );
        player.saveHistory(this.id, player.id);
        player.updateUserStats(player.id);
      }
    }
    return ended;
  }

  // Joueurs encore en jeu (ni éliminés, ni vainqueur, ni à court de phrases)
  public alivePlayers() {
    return this.list_players.filter((p) => !p.finish && p.state === "normal");
  }

  public eliminate(player: Player) {
    if (player.state === "eliminated") return;
    player.state = "eliminated";
    // Compteur et pas Date.now() : deux éliminations dans la même ms seraient à égalité
    player.eliminationOrder = ++this.eliminations;
    // Battle Royale : le dernier encore en jeu gagne
    const alive = this.alivePlayers();
    if (this.mode === Mode.BATTLE_ROYALE && this.list_players.length > 1 && alive.length === 1) {
      alive[0].state = "winner";
    }
    this.updateRanking();
  }

  private addGauge(player: Player, amount: number) {
    player.gauge = Math.min(GAUGE_MAX, player.gauge + amount);
    if (player.gauge >= GAUGE_MAX) this.eliminate(player);
  }

  // Renvoie l'attaque déclenchée par une bonne réponse en Battle Royale
  public submitAnswer(player: Player, response: string): Attack | null {
    const correct = player.addSubmit(response);
    let attack: Attack | null = null;

    if (correct === undefined) {
      // Réponse ignorée (déjà donnée)
    } else if (this.mode === Mode.ENDURANCE) {
      // Endurance : chaque faute (ou temps écoulé) coûte une vie
      if (!correct && --player.lives <= 0) this.eliminate(player);
    } else if (!correct) {
      this.addGauge(player, FAULT_GAUGE);
    } else {
      player.gauge = Math.max(0, player.gauge - CORRECT_RELIEF);
      const targets = this.alivePlayers().filter((p) => p !== player);
      const target = targets[Math.floor(Math.random() * targets.length)];
      if (target) {
        attack = { target, effect: Math.random() < 0.5 ? "blur" : "scramble" };
        this.addGauge(target, ATTACK_GAUGE);
      }
    }

    this.updateRanking();
    return attack;
  }

  public updateRanking() {
    // Battle Royale : en jeu devant, puis éliminés du plus tard au plus tôt.
    // Deux joueurs en jeu : Infinity - Infinity = NaN, faux, on passe aux points.
    const out = (p: Player) =>
      this.mode === Mode.BATTLE_ROYALE ? (p.eliminationOrder ?? Infinity) : 0;
    // À égalité de points, le plus rapide passe devant (sinon l'ordre d'arrivée au lobby décidait)
    this.list_players.sort(
      (a, b) => out(b) - out(a) || b.points - a.points || a.avgTime - b.avgTime,
    );

    this.list_players.forEach((player, idx) => {
      player.rank = idx + 1;
    });
  }
}
