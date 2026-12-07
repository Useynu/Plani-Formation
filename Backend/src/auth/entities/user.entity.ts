import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  // Token de réinitialisation du mot de passe (hashé)
  @Column({ type: 'varchar', nullable: true })
 resetPasswordToken: string | null;
  
  // Date d'expiration du token
  @Column({ type: 'timestamp', nullable: true })
  resetPasswordExpires: Date | null;
}