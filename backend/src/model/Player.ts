export class Player {
  id: string;

  name: string;
  initials: string;

  constructor(id:string, name:string){
    this.id = id;
    this.name = name;
    this.initials = this.getInitials(name);
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

}