import {
  IsString,
  IsNumber,
  IsOptional,
  IsIn,
  IsDateString,
} from 'class-validator';

export class CreateCourDto {
  @IsString()
  intitule: string;

  @IsDateString()
  date_debut: string;

  @IsDateString()
  date_fin: string;

  @IsNumber()
  formateur_id: number;

  @IsNumber()
  salle_id: number;

  @IsNumber()
  groupe_id: number;

  @IsOptional()
  @IsIn(['PLANIFIE', 'ANNULE'])
  statut?: 'PLANIFIE' | 'ANNULE';
}