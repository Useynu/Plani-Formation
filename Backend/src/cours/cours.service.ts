import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cour } from './entities/cour.entity.js';
import { CreateCourDto } from './dto/create-cour.dto.js';
import { UpdateCourDto } from './dto/update-cour.dto.js';

@Injectable()
export class CoursService {
  constructor(
    @InjectRepository(Cour)
    private readonly coursRepository: Repository<Cour>,
  ) {}

  // AJOUTER UN COURS
  async create(createCourDto: CreateCourDto, userId: number) {
    const debut = new Date(createCourDto.date_debut);
    const fin = new Date(createCourDto.date_fin);

    // Vérifier les dates
    if (
      isNaN(debut.getTime()) ||
      isNaN(fin.getTime()) ||
      fin <= debut
    ) {
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    }

    // Vérifier que les ressources appartiennent à l'utilisateur
    await this.verifierRessources(
      createCourDto.formateur_id,
      createCourDto.salle_id,
      createCourDto.groupe_id,
      userId,
    );

    // Vérifier la capacité de la salle
    if (!createCourDto.statut || createCourDto.statut === 'PLANIFIE') {
      await this.verifierCapacite(
        createCourDto.salle_id,
        createCourDto.groupe_id,
        userId,
      );
    }

    const cours = this.coursRepository.create({
      ...createCourDto,
      user_id: userId,
    });

    try {
      return await this.coursRepository.save(cours);
    } catch (error: any) {
      if (error.code === '23P01') {
        throw new ConflictException(
          'Conflit : le formateur, la salle ou le groupe est déjà occupé sur ce créneau.',
        );
      }

      throw error;
    }
  }

  // AFFICHER TOUS LES COURS DE L'UTILISATEUR
  async findAll(userId: number) {
    return this.coursRepository.find({
      where: { user_id: userId },
    });
  }

  // AFFICHER LE PLANNING DE L'UTILISATEUR
  async findPlanning(debut: string, fin: string, userId: number) {
    const dateDebut = new Date(debut);
    const dateFin = new Date(fin);

    if (
      isNaN(dateDebut.getTime()) ||
      isNaN(dateFin.getTime()) ||
      dateFin <= dateDebut
    ) {
      throw new BadRequestException(
        'La période demandée est invalide.',
      );
    }

    return this.coursRepository
      .createQueryBuilder('cours')
      .where('cours.user_id = :userId', { userId })
      .andWhere('cours.date_debut < :fin', { fin: dateFin })
      .andWhere('cours.date_fin > :debut', { debut: dateDebut })
      .orderBy('cours.date_debut', 'ASC')
      .getMany();
  }

  // CONSULTER UN COURS
  async findOne(id: number, userId: number) {
    const cours = await this.coursRepository.findOneBy({
      id,
      user_id: userId,
    });

    if (!cours) {
      throw new NotFoundException(`Cours ${id} introuvable.`);
    }

    return cours;
  }

  // MODIFIER UN COURS
  async update(
    id: number,
    updateCourDto: UpdateCourDto,
    userId: number,
  ) {
    const cours = await this.findOne(id, userId);

    Object.assign(cours, updateCourDto);

    // Empêcher le changement de propriétaire
    cours.user_id = userId;

    // Vérifier les ressources utilisées
    await this.verifierRessources(
      cours.formateur_id,
      cours.salle_id,
      cours.groupe_id,
      userId,
    );

    const debut = new Date(cours.date_debut);
    const fin = new Date(cours.date_fin);

    if (
      isNaN(debut.getTime()) ||
      isNaN(fin.getTime()) ||
      fin <= debut
    ) {
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    }

    if (!cours.statut || cours.statut === 'PLANIFIE') {
      await this.verifierCapacite(
        cours.salle_id,
        cours.groupe_id,
        userId,
      );
    }

    try {
      return await this.coursRepository.save(cours);
    } catch (error: any) {
      if (error.code === '23P01') {
        throw new ConflictException(
          'Conflit : le formateur, la salle ou le groupe est déjà occupé sur ce créneau.',
        );
      }

      throw error;
    }
  }

  // SUPPRIMER UN COURS
  async remove(id: number, userId: number) {
    const cours = await this.findOne(id, userId);

    await this.coursRepository.remove(cours);

    return {
      message: 'Cours supprimé avec succès.',
    };
  }

  // VÉRIFIER QUE LES RESSOURCES APPARTIENNENT AU COMPTE
  private async verifierRessources(
    formateurId: number,
    salleId: number,
    groupeId: number,
    userId: number,
  ) {
    const resultat = await this.coursRepository.query(
      `SELECT
        EXISTS (
          SELECT 1 FROM formateur
          WHERE id = $1 AND user_id = $4
        ) AS formateur_valide,

        EXISTS (
          SELECT 1 FROM salle
          WHERE id = $2 AND user_id = $4
        ) AS salle_valide,

        EXISTS (
          SELECT 1 FROM groupe
          WHERE id = $3 AND user_id = $4
        ) AS groupe_valide`,
      [formateurId, salleId, groupeId, userId],
    );

    if (
      !resultat[0].formateur_valide ||
      !resultat[0].salle_valide ||
      !resultat[0].groupe_valide
    ) {
      throw new BadRequestException(
        'Formateur, salle ou groupe invalide : vérifiez que ces éléments appartiennent à votre compte.',
      );
    }
  }

  // VÉRIFIER LA CAPACITÉ DE LA SALLE
  private async verifierCapacite(
    salleId: number,
    groupeId: number,
    userId: number,
  ) {
    const resultat = await this.coursRepository.query(
      `SELECT s.capacite, g.effectif
       FROM salle s
       CROSS JOIN groupe g
       WHERE s.id = $1
       AND g.id = $2
       AND s.user_id = $3
       AND g.user_id = $3`,
      [salleId, groupeId, userId],
    );

    if (resultat.length > 0) {
      const capacite = Number(resultat[0].capacite);
      const effectif = Number(resultat[0].effectif);

      if (capacite < effectif) {
        throw new BadRequestException(
          'Capacité insuffisante : la salle ne peut pas accueillir ce groupe.',
        );
      }
    }
  }
}