import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'cours' })
export class Cour {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  intitule: string;

  @Column({ type: 'timestamp', name: 'date_debut' })
  date_debut: Date;

  @Column({ type: 'timestamp', name: 'date_fin' })
  date_fin: Date;

  @Column({ type: 'integer' })
  formateur_id: number;

  @Column({ type: 'integer' })
  salle_id: number;

  @Column({ type: 'integer' })
  groupe_id: number;

  @Column({
    type: 'enum',
    enum: ['PLANIFIE', 'ANNULE'],
    enumName: 'cours_statut',
    default: 'PLANIFIE',
  })
  statut: string;

  @Column({ type: 'timestamptz', name: 'created_at', nullable: true })
  created_at: Date | null;

  @Column({ type: 'timestamptz', name: 'updated_at', nullable: true })
  updated_at: Date | null;

  @Column({ type: 'integer' })
  user_id: number;
}