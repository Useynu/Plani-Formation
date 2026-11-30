export class CreateCourDto {
  intitule: string;

  date_debut: Date;

  date_fin: Date;

  formateur_id: number;

  salle_id: number;

  groupe_id: number;

  statut?: 'PLANIFIE' | 'ANNULE';
}