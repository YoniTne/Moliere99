export class Sentences{

    numberSentences: number;
    content: string;
    answer: string;
    category: string;
    difficulty: number;
    explanation: string;
    constructor(content: string, answer: string, category: string, difficulty: number, explanation: string, numberSentences: number){
        this.content = content;
        this.answer = answer;
        this.category = category;
        this.difficulty = difficulty;
        this.explanation = explanation;
        this.numberSentences = numberSentences
    }
}