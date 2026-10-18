export class Sentences{
    idSentences: number;
    numberSentences: number;
    content: string;
    // Champ privé JS (#) : JSON.stringify l'ignore, la réponse ne part jamais au navigateur
    #answer: string = "";
    category: string;
    difficulty: number;

    constructor(id: number, content: string, category: string, difficulty: number, numberSentences: number){
        this.idSentences = id;
        this.content = content;
        this.category = category;
        this.difficulty = difficulty;
        this.numberSentences = numberSentences
    }

    public async get_reponse(){
        try {
            const apiUrl = process.env.PRIVATE_API_URL || "http://localhost:7654";
            const res = await fetch(`${apiUrl}/sentences_anwser/${this.idSentences}`);
            if (!res.ok) {
                throw new Error(`Erreur ${res.status}`);
            }
            const result = await res.json();
            if (result.answer) {
                this.#answer = result.answer;
            }
        } catch (error) {
            // Sans réponse, toutes les propositions seraient comptées fausses
            console.error(`Réponse introuvable pour la phrase ${this.idSentences}:`, error);
        }
    }

    public check_reponse(response: string): boolean {
        // Réponse non chargée : sinon " " (fin du temps) serait égal à "" et compté juste
        if (!this.#answer) return false;
        // Normalisation : minuscule, espaces, suppression ponctuation finale
        const normalize = (str: string) =>
            str.replace(/\s+/g, ' ').trim().replace(/\s*[.!?…]+$/, '').toLowerCase();
        return normalize(response) === normalize(this.#answer);
    }
}