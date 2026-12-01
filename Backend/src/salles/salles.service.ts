import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Salle } from './salle.entity.js';

@Injectable()
export class SallesService {
  constructor(
    @InjectRepository(Salle)
    private salleRepository: Repository<Salle>,
  ) {}

  // Afficher toutes les salles
  afficherSalles() {
    return this.salleRepository.find();
  }

  // Afficher une salle par son ID
  afficherSalle(id: number) {
    return this.salleRepository.findOneBy({ id });
  }

  // Ajouter une salle
  ajouterSalle(salle: Partial<Salle>) {
    const nouvelleSalle = this.salleRepository.create(salle);
    return this.salleRepository.save(nouvelleSalle);
  }

  // Modifier une salle
  async modifierSalle(id: number, nouvellesDonnees: Partial<Salle>) {
    await this.salleRepository.update(id, nouvellesDonnees);
    return this.salleRepository.findOneBy({ id });
  }

  // Supprimer une salle
  async supprimerSalle(id: number) {
    try {
      const resultat = await this.salleRepository.delete(id);

      if (resultat.affected === 0) {
        throw new ConflictException('Salle introuvable.');
      }

      return {
        message: 'Salle supprimée avec succès !',
      };

    } catch (error: any) {
      if (error?.driverError?.code === '23503') {
        throw new ConflictException(
          'Impossible de supprimer cette salle : elle est utilisée par un ou plusieurs cours.',
        );
      }

      throw error;
    }
  }
}