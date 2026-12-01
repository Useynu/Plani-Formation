import { Injectable,NotFoundException,ConflictException,} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Groupe } from './groupe.entity.js';

@Injectable()
export class GroupesService {

  constructor(
    @InjectRepository(Groupe)
    private groupeRepository: Repository<Groupe>,
  ) {}

  // AFFICHER TOUS LES GROUPES
  afficherGroupes() {
    return this.groupeRepository.find();
  }

  // AFFICHER UN GROUPE PAR SON ID
  async afficherGroupe(id: number) {
    const groupe = await this.groupeRepository.findOneBy({ id });

    if (!groupe) {
      throw new NotFoundException(`Groupe ${id} introuvable.`);
    }

    return groupe;
  }

  // AJOUTER UN GROUPE
  ajouterGroupe(groupe: Partial<Groupe>) {
    const nouveauGroupe = this.groupeRepository.create(groupe);
    return this.groupeRepository.save(nouveauGroupe);
  }

  // MODIFIER UN GROUPE
  async modifierGroupe(id: number, nouvellesDonnees: Partial<Groupe>) {
    await this.afficherGroupe(id);
    await this.groupeRepository.update(id, nouvellesDonnees);

    return this.afficherGroupe(id);
  }

  // SUPPRIMER UN GROUPE
  async supprimerGroupe(id: number) {
    await this.afficherGroupe(id);

    try {
      await this.groupeRepository.delete(id);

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