import { Sentences } from "./Sentences.js";
import ws from "ws";

export class Player {
  id: string;
  points: number;
  name: string;
  initials: string;
  client: ws;
  currentSentence: Sentences | null;

  responses: Record<number, { response: string; correct: boolean; pointsGained: number }> = {};
  constructor(id:string, name:string, client: ws, ){
    this.id = id;
    this.name = name;
    this.initials = this.getInitials(name);
    this.points = 0;
    this.client = client;
    this.currentSentence = null;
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

  public addSubmit(response: string) {
    if (this.currentSentence) {
      const isValid = this.currentSentence.check_reponse(response);
      const pointsGained = isValid ? 20 : 0;
      this.responses[this.currentSentence.idSentences] = {
        response,
        correct: isValid,
        pointsGained
      };
      this.points += pointsGained;
      console.log("La phrase est : ", isValid, pointsGained)
    }
  }
}