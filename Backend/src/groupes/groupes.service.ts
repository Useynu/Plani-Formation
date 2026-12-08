import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Groupe } from './groupe.entity.js';

@Injectable()
export class GroupesService {
  constructor(
    @InjectRepository(Groupe)
    private groupeRepository: Repository<Groupe>,
  ) {}

  // AFFICHER LES GROUPES DE L'UTILISATEUR CONNECTÉ
  afficherGroupes(userId: number) {
    return this.groupeRepository.find({
      where: { user_id: userId },
    });
  }

  // AFFICHER UN GROUPE
  async afficherGroupe(id: number, userId: number) {
    const groupe = await this.groupeRepository.findOneBy({
      id,
      user_id: userId,
    });

    if (!groupe) {
      throw new NotFoundException(`Groupe ${id} introuvable.`);
    }

    return groupe;
  }

  // AJOUTER UN GROUPE
  ajouterGroupe(groupe: Partial<Groupe>, userId: number) {
    const nouveauGroupe = this.groupeRepository.create({
      ...groupe,
      user_id: userId,
    });

    return this.groupeRepository.save(nouveauGroupe);
  }

  // MODIFIER UN GROUPE
  async modifierGroupe(
    id: number,
    nouvellesDonnees: Partial<Groupe>,
    userId: number,
  ) {
    const groupe = await this.afficherGroupe(id, userId);

    Object.assign(groupe, nouvellesDonnees);

    // Empêcher le changement de propriétaire
    groupe.user_id = userId;

    return this.groupeRepository.save(groupe);
  }

  // SUPPRIMER UN GROUPE
  async supprimerGroupe(id: number, userId: number) {
    await this.afficherGroupe(id, userId);

    try {
      await this.groupeRepository.delete({
        id,
        user_id: userId,
      });

      return {
        message: 'Groupe supprimé avec succès.',
      };
    } catch (error: any) {
      if (error?.driverError?.code === '23503') {
        throw new ConflictException(
          'Impossible de supprimer ce groupe : il est associé à un ou plusieurs cours.',
        );
      }

      throw error;
    }
  }
}