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

  // Vérification de l'adresse e-mail
  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  // Token de vérification de l'adresse e-mail
  @Column({ type: 'varchar', nullable: true })
  emailVerificationToken: string | null;

  // Date d'expiration du token de vérification
  @Column({ type: 'timestamp', nullable: true })
  emailVerificationExpires: Date | null;

  // Token de réinitialisation du mot de passe (hashé)
  @Column({ type: 'varchar', nullable: true })
  resetPasswordToken: string | null;

  // Date d'expiration du token
  @Column({ type: 'timestamp', nullable: true })
  resetPasswordExpires: Date | null;
}