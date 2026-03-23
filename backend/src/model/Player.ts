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

  precision: string;
  avgTime: number;
  maxStreak: number;
  xp: number;
  elo: number;

  responses: Record<number, { response: string; correct: boolean; timeSpend: number }> = {};
  constructor(id:string, name:string, client: ws, ){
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
    this.elo = 0;
    this.rank = 0;
    this.finish = false;

  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

  public changecurrentSentence(sentence: Sentences){
    this.currentSentence = sentence;
  }

  public addSubmit(response: string, timeSpend: number) {
    if (this.currentSentence) {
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
  }

  private updateScore() {

    const responsesArray = Object.values(this.responses);
    const total = responsesArray.length;
    if (total === 0) {
      this.precision = "0/0";
      this.avgTime = 0;
      this.maxStreak = 0;
      this.xp = 0;
      this.elo = 0;
      return;
    }

    // Précision
    const correctCount = responsesArray.filter(r => r.correct).length;
    this.precision = `${correctCount}/${total}`;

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

    // XP et ELO (exemple simple)
    this.xp = correctCount * 5 + maxStreak * 2;
    this.elo = correctCount * 2 + maxStreak;
  }
}