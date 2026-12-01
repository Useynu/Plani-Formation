import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Formateur } from './formateur.entity.js';

@Injectable()
export class FormateursService {
  constructor(
    @InjectRepository(Formateur)
    private formateurRepository: Repository<Formateur>,
  ) {}

  // Afficher tous les formateurs
  afficherFormateurs() {
    return this.formateurRepository.find();
  }

  // Afficher un formateur par son ID
  afficherFormateur(id: number) {
    return this.formateurRepository.findOneBy({ id });
  }

  // Ajouter un formateur
  ajouterFormateur(formateur: Partial<Formateur>) {
    const nouveauFormateur = this.formateurRepository.create(formateur);
    return this.formateurRepository.save(nouveauFormateur);
  }

  // Modifier un formateur
  async modifierFormateur(id: number, nouvellesDonnees: Partial<Formateur>) {
    await this.formateurRepository.update(id, nouvellesDonnees);
    return this.formateurRepository.findOneBy({ id });
  }

  // Supprimer un formateur
  async supprimerFormateur(id: number) {
    try {
      const resultat = await this.formateurRepository.delete(id);

      if (resultat.affected === 0) {
        throw new ConflictException('Formateur introuvable.');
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