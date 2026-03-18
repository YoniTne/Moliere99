export class Player {
  id: string;
  points: number;
  name: string;
  initials: string;

  constructor(id:string, name:string){
    this.id = id;
    this.name = name;
    this.initials = this.getInitials(name);
    this.points = 0;
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

}