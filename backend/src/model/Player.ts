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

  precision: string;
  avgTime: number;
  maxStreak: number;
  xp: number;
  elo: number; // cote actuelle, lue en base au lancement de la partie
  eloGained: number;
  correctSentences: number;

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

  public changecurrentSentence(sentence: Sentences) {
    this.currentSentence = sentence;
  }

  public addSubmit(response: string, timeSpend: number) {
    // Une seule réponse par phrase : renvoyer la dernière ne rapporte plus de points
    if (!this.currentSentence || this.responses[this.currentSentence.idSentences]) {
      return;
    }
    const isValid = this.currentSentence.check_reponse(response);
    const pointsGained = isValid ? 20 : 0;
    this.responses[this.currentSentence.idSentences] = {
      response,
      correct: isValid,
      timeSpend,
    };
    this.points += pointsGained;

    this.updateScore();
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

  public updateXpElo(nb_joueur: number, elo_average: number) {
    // calcul d'XP baseé sur position (rank), correct sentences, and max streak
    const positionXp =
      nb_joueur > 1
        ? Math.round(((nb_joueur - this.rank) / (nb_joueur - 1)) * 200)
        : 200;
    const correctSentencesXp = this.correctSentences * 20;
    const maxStreakXp = this.maxStreak * 10;
    this.xp = positionXp + correctSentencesXp + maxStreakXp;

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
      const wordsPerMin: number = 1;

      const response = await fetch(
        "http://localhost:7654/insert_game_history",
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
      const statsRes = await fetch(
        `${process.env.PUBLIC_API_URL || "http://localhost:6543"}/user/stats/${userId}`,
      );
      let currentStats;
      if (statsRes.status === 404) {
        currentStats = {
          correctSentencesTotal: 0,
          elo: 900,
          experience: 0,
          gamesPlayed: 0,
          timePlayed: 0,
          wins: 0,
          wordsPerMin: 0,
        };
      } else if (!statsRes.ok) {
        throw new Error(
          `Erreur lors de la récupération des stats: ${statsRes.status}`,
        );
      } else {
        const currentStats = await statsRes.json();

        const correctSentencesTotal: number =
          currentStats.correctSentencesTotal + this.correctSentences;
        const elo: number = currentStats.elo + this.eloGained;
        const experience: number = currentStats.experience + this.xp;
        const gamesPlayed: number = currentStats.gamesPlayed + 1;
        const timePlayed: number = currentStats.timePlayed + 1;

        let win = 0;
        if (this.rank === 1) {
          win = 1;
        }

        const wins: number = currentStats.wins + win;
        const wordsPerMin: number = currentStats.wordsPerMin + 0;
        const updateRes = await fetch("http://localhost:7654/update_user_stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            correctSentencesTotal,
            elo,
            experience,
            gamesPlayed,
            timePlayed,
            wins,
            wordsPerMin,
          }),
        });
        if (!updateRes.ok) {
          throw new Error(
            `Erreur lors de la mise à jour des stats: ${updateRes.status}`,
          );
        }
        return await updateRes.json();
      }
    } catch (error) {
      // Pas de throw : la méthode est appelée sans await, un rejet ferait planter le serveur
      console.error("Erreur updateUserStats:", error);
    }
  }
}
