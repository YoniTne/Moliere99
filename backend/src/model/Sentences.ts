export class Sentences{
    idSentences: number;
    numberSentences: number;
    content: string;
    private answer: string = "";
    category: string;
    difficulty: number;
    explanation: string = "";

    constructor(id: number, content: string, category: string, difficulty: number, numberSentences: number){
        this.idSentences = id;
        this.content = content;
        this.category = category;
        this.difficulty = difficulty;
        this.numberSentences = numberSentences
        this.get_reponse();
    }

    private async get_reponse(){
        try {
            const apiUrl = process.env.PRIVATE_API_URL || "http://localhost:7654";
            const res = await fetch(`${apiUrl}/sentences_anwser/${this.idSentences}`);
            if (res.ok) {
                const result = await res.json();
                if (result.answer) {
                    this.answer = result.answer;
                }
                if (result.explanation) {
                    this.explanation = result.explanation;
                }
            }

        } catch {
            console.log("erreur");
        }
    }

    public check_reponse(response: string): boolean {
        console.log("Correction : ", this.answer, response);
        // Normalisation : minuscule, espaces, suppression ponctuation finale
        const normalize = (str: string) =>
            str.trim().replace(/\s+/g, ' ');
        return normalize(response) === normalize(this.answer);
    }
}