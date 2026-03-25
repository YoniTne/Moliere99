import { randomUUID, UUID } from 'crypto';

export class Message{
    id: UUID;
    text: string;
    authorId: string;
    authorname: string;
    time: Date;

    constructor(text: string, authorId: string, authorname: string){
        this.id = randomUUID();
        this.text = text;
        this.authorId = authorId;
        this.time = new Date();
        this.authorname = authorname;
    }
}