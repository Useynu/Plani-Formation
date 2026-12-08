import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Formateur } from './formateur.entity.js';

@Injectable()
export class FormateursService {
  constructor(
    @InjectRepository(Formateur)
    private formateurRepository: Repository<Formateur>,
  ) {}

  // Afficher uniquement les formateurs de l'utilisateur connecté
  afficherFormateurs(userId: number) {
    return this.formateurRepository.find({
      where: { user_id: userId },
    });
  }

  // Afficher un formateur appartenant à l'utilisateur connecté
  afficherFormateur(id: number, userId: number) {
    return this.formateurRepository.findOneBy({
      id,
      user_id: userId,
    });
  }

  // Ajouter un formateur à l'utilisateur connecté
  ajouterFormateur(formateur: Partial<Formateur>, userId: number) {
    const nouveauFormateur = this.formateurRepository.create({
      ...formateur,
      user_id: userId,
    });

    return this.formateurRepository.save(nouveauFormateur);
  }

  // Modifier uniquement un formateur appartenant à l'utilisateur connecté
  async modifierFormateur(
    id: number,
    nouvellesDonnees: Partial<Formateur>,
    userId: number,
  ) {
    const formateur = await this.formateurRepository.findOneBy({
      id,
      user_id: userId,
    });

    if (!formateur) {
      throw new NotFoundException('Formateur introuvable.');
    }

    Object.assign(formateur, nouvellesDonnees);

    // Empêcher toute modification du propriétaire
    formateur.user_id = userId;

    return this.formateurRepository.save(formateur);
  }

  // Supprimer uniquement un formateur appartenant à l'utilisateur connecté
  async supprimerFormateur(id: number, userId: number) {
    try {
      const resultat = await this.formateurRepository.delete({
        id,
        user_id: userId,
      });

      if (resultat.affected === 0) {
        throw new NotFoundException('Formateur introuvable.');
      }

      return {
        message: 'Formateur supprimé avec succès !',
      };
    } catch (error: any) {
      if (error?.driverError?.code === '23503') {
        throw new ConflictException(
          'Impossible de supprimer ce formateur : il est associé à un ou plusieurs cours.',
        );
      }

      throw error;
    }
  }
}