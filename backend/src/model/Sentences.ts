export class Sentences{

    content: string;
    answer: string;
    category: string;
    difficulty: string;
    explanation: string;
    constructor(content: string, answer: string, category: string, difficulty: string, explanation: string){
        this.content = content;
        this.answer = answer;
        this.category = category;
        this.difficulty = difficulty;
        this.explanation = explanation;
    }
}