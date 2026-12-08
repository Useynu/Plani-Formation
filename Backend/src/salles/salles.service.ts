import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Salle } from './salle.entity.js';

@Injectable()
export class SallesService {
  constructor(
    @InjectRepository(Salle)
    private salleRepository: Repository<Salle>,
  ) {}

  // Afficher uniquement les salles de l'utilisateur connecté
  afficherSalles(userId: number) {
    return this.salleRepository.find({
      where: { user_id: userId },
    });
  }

  // Afficher une salle appartenant à l'utilisateur connecté
  afficherSalle(id: number, userId: number) {
    return this.salleRepository.findOneBy({
      id,
      user_id: userId,
    });
  }

  // Ajouter une salle à l'utilisateur connecté
  ajouterSalle(salle: Partial<Salle>, userId: number) {
    const nouvelleSalle = this.salleRepository.create({
      ...salle,
      user_id: userId,
    });

    return this.salleRepository.save(nouvelleSalle);
  }

  // Modifier uniquement une salle appartenant à l'utilisateur connecté
  async modifierSalle(
    id: number,
    nouvellesDonnees: Partial<Salle>,
    userId: number,
  ) {
    const salle = await this.salleRepository.findOneBy({
      id,
      user_id: userId,
    });

    if (!salle) {
      throw new NotFoundException('Salle introuvable.');
    }

    Object.assign(salle, nouvellesDonnees);

    // Empêcher toute modification du propriétaire
    salle.user_id = userId;

    return this.salleRepository.save(salle);
  }

  // Supprimer uniquement une salle appartenant à l'utilisateur connecté
  async supprimerSalle(id: number, userId: number) {
    try {
      const resultat = await this.salleRepository.delete({
        id,
        user_id: userId,
      });

      if (resultat.affected === 0) {
        throw new NotFoundException('Salle introuvable.');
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