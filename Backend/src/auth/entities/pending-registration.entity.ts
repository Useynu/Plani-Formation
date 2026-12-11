import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('pending_registrations')
export class PendingRegistration {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  email: string;

  // Mot de passe déjà crypté avec bcrypt
  @Column()
  password: string;

  // Token de confirmation hashé
  @Column({ type: 'varchar' })
  emailVerificationToken: string;

  // Date d'expiration du lien
  @Column({ type: 'timestamp' })
  emailVerificationExpires: Date;

  @CreateDateColumn()
  createdAt: Date;
}