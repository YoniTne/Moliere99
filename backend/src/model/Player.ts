export class Player {
  id: string;

  data: string; // Chargement des données utilisateurs avec la session 
  username: string;
  initials: string;

  constructor(id:string){ // Création d'un user lors d'une nouvelle session
    this.id = id;
    this.data = this.load_data();

    // A CHANGER
    this.username = this.data;
    this.initials = this.data;
  }

  private load_data(){
    return ""
  }
}