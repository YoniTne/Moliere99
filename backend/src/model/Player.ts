import { Sentences } from "./Sentences.js";
import ws from "ws";
export class Player {
  id: string;
  points: number;
  name: string;
  initials: string;
  client: ws;
  currentSentence: Sentences | null;
  rank: number;
  finish: boolean;
  state: "winner" | "normal" | "eliminated" = "normal";
  lives = 3; // ne baisse qu'en Endurance
  gauge = 0; // Battle Royale : écran qui se remplit, éliminé à 100
  eliminationOrder: number | null = null; // 1 = premier éliminé, pour classer les éliminés

  precision: string;
  avgTime: number;
  maxStreak: number;
  xp: number;
  elo: number; // cote actuelle, lue en base au lancement de la partie
  eloGained: number;
  wordsPerMin: number;
  correctSentences: number;
  #sentenceStart = 0; // affichage de la phrase en cours (ms)

  responses: Record<
    number,
    { response: string; correct: boolean; timeSpend: number }
  > = {};

  constructor(id: string, name: string, client: ws) {
    this.id = id;
    this.name = name;
    this.initials = this.getInitials(name);
    this.points = 0;
    this.client = client;
    this.currentSentence = null;
    this.precision = "";
    this.avgTime = 0;
    this.maxStreak = 0;
    this.xp = 0;
    this.elo = 900; // valeur par défaut en base
    this.eloGained = 0;
    this.wordsPerMin = 0;
    this.rank = 0;
    this.finish = false;
    this.correctSentences = 0;
  }

  // Ce qui part au navigateur : ni la socket (~4,5 Ko de données internes), ni les réponses tapées
  toJSON() {
    const { client, responses, currentSentence, ...rest } = this;
    return rest;
  }

  private getInitials(name: string): string {
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  }

  // Temps passé sur la phrase en cours (ms), 0 avant la première
  public timeOnSentence() {
    return this.currentSentence ? Date.now() - this.#sentenceStart : 0;
  }

  public changecurrentSentence(sentence: Sentences) {
    this.currentSentence = sentence;
    this.#sentenceStart = Date.now();
  }

  // Renvoie si la réponse est juste, ou undefined si elle est ignorée
  public addSubmit(response: string): boolean | undefined {
    // Une seule réponse par phrase : renvoyer la dernière ne rapporte plus de points
    if (!this.currentSentence || this.responses[this.currentSentence.idSentences]) {
      return;
    }
    // Temps mesuré par le serveur : celui envoyé par le client était falsifiable
    const timeSpend = (Date.now() - this.#sentenceStart) / 1000;
    const isValid = this.currentSentence.check_reponse(response);
    const pointsGained = isValid ? 20 : 0;
    this.responses[this.currentSentence.idSentences] = {
      response,
      correct: isValid,
      timeSpend,
    };
    this.points += pointsGained;

    this.updateScore();
    return isValid;
  }

  private updateScore() {
    const responsesArray = Object.values(this.responses);
    const total = responsesArray.length;

    // Précision
    this.correctSentences = responsesArray.filter((r) => r.correct).length;
    this.precision = `${this.correctSentences}/${total}`;

    // Temps moyen
    const totalTime = responsesArray.reduce((sum, r) => sum + r.timeSpend, 0);
    this.avgTime = parseFloat((totalTime / total).toFixed(2));

    // Mots par minute : seulement les réponses justes, sinon coller un long texte suffirait à finir premier
    const words = responsesArray
      .filter((r) => r.correct)
      .reduce((sum, r) => sum + (r.response.match(/\S+/g)?.length ?? 0), 0);
    this.wordsPerMin = totalTime > 0 ? Math.round(words / (totalTime / 60)) : 0;

    // Série max
    let maxStreak = 0;
    let currentStreak = 0;
    for (const r of responsesArray) {
      if (r.correct) {
        currentStreak++;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }
    this.maxStreak = maxStreak;
  }

  public updateXpElo(nb_joueur: number, elo_average: number, xpBonus = 1) {
    // calcul d'XP baseé sur position (rank), correct sentences, and max streak
    const positionXp =
      nb_joueur > 1
        ? Math.round(((nb_joueur - this.rank) / (nb_joueur - 1)) * 200)
        : 200;
    const correctSentencesXp = this.correctSentences * 20;
    const maxStreakXp = this.maxStreak * 10;
    this.xp = Math.round((positionXp + correctSentencesXp + maxStreakXp) * xpBonus);

    // calcul d'elo basé position, average elo, player elo, correct sentences, max streak
    const positionFactor =
      nb_joueur > 1 ? (nb_joueur - this.rank) / (nb_joueur - 1) : 1;
    const eloDiff = elo_average - this.elo;
    const expectedScore = 1 / (1 + Math.pow(10, eloDiff / 400));
    const performanceBonus = this.correctSentences * 2 + this.maxStreak;
    this.eloGained = Math.round(
      32 * (positionFactor - expectedScore) + performanceBonus,
    );
  }

  public async loadElo() {
    try {
      const res = await fetch(
        `${process.env.PUBLIC_API_URL || "http://localhost:6543"}/user/stats/${this.id}`,
      );
      if (!res.ok) {
        throw new Error(`Erreur ${res.status}`);
      }
      this.elo = (await res.json()).elo;
    } catch (error) {
      console.error("Erreur loadElo:", error);
    }
  }

  public async saveHistory(gameId: number, userId: string) {
    try {
      const correctSentences: number = this.correctSentences;
      const eloGained: number = this.eloGained;
      const experienceGained: number = this.xp;
      const rank: number = this.rank;
      const wordsPerMin: number = this.wordsPerMin;

      const response = await fetch(
        `${process.env.PRIVATE_API_URL || "http://localhost:7654"}/insert_game_history`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            correctSentences,
            eloGained,
            experienceGained,
            gameId,
            rank,
            userId,
            wordsPerMin,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Erreur ${response.status}`);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  }

  public async updateUserStats(userId: string) {
    try {
      // Seulement les gains de la partie : l'API les ajoute aux totaux en une requête
      const timePlayed = Math.round(
        Object.values(this.responses).reduce((sum, r) => sum + r.timeSpend, 0),
      );
      const updateRes = await fetch(
        `${process.env.PRIVATE_API_URL || "http://localhost:7654"}/update_user_stats`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            correctSentences: this.correctSentences,
            eloGained: this.eloGained,
            experience: this.xp,
            timePlayed,
            win: this.rank === 1 ? 1 : 0,
            wordsPerMin: this.wordsPerMin,
          }),
        },
      );
      if (!updateRes.ok) {
        throw new Error(
          `Erreur lors de la mise à jour des stats: ${updateRes.status}`,
        );
      }
    } catch (error) {
      // Pas de throw : la méthode est appelée sans await, un rejet ferait planter le serveur
      console.error("Erreur updateUserStats:", error);
    }
  }
}
