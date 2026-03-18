import ws from "ws";

export class Player {
  id: string;
  points: number;
  name: string;
  initials: string;
  client: ws;

  constructor(id:string, name:string, client: ws){
    this.id = id;
    this.name = name;
    this.initials = this.getInitials(name);
    this.points = 0;
    this.client = client;
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

}