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

  async create(createCourDto: CreateCourDto) {
    const debut = new Date(createCourDto.date_debut);
    const fin = new Date(createCourDto.date_fin);

    console.log("Date début reçue :", createCourDto.date_debut);
   console.log("Date fin reçue :", createCourDto.date_fin);

   console.log("Début converti :", debut);
   console.log("Fin convertie :", fin);

   console.log("Comparaison fin <= début :", fin <= debut);

    if (
      isNaN(debut.getTime()) ||
      isNaN(fin.getTime()) ||
      fin <= debut
    ) {
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    }
    
    if (!createCourDto.statut || createCourDto.statut === 'PLANIFIE') {
  await this.verifierCapacite(
    createCourDto.salle_id,
    createCourDto.groupe_id,
  );
}
    const cours = this.coursRepository.create(createCourDto);

    try {
      return await this.coursRepository.save(cours);
    }  
      catch (error: any) {
  if (error.code === '23P01') {
        throw new ConflictException(
          'Conflit : le formateur, la salle ou le groupe est déjà occupé sur ce créneau.',
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.coursRepository.find();
  }
   async findPlanning(debut: string, fin: string) {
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
    .where('cours.date_debut < :fin', { fin: dateFin })
    .andWhere('cours.date_fin > :debut', { debut: dateDebut })
    .orderBy('cours.date_debut', 'ASC')
    .getMany();
}
  async findOne(id: number) {
    const cours = await this.coursRepository.findOneBy({ id });

    if (!cours) {
      throw new NotFoundException(`Cours ${id} introuvable.`);
    }

    return cours;
  }

  async update(id: number, updateCourDto: UpdateCourDto) {
    const cours = await this.findOne(id);

    Object.assign(cours, updateCourDto);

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
  );
}

    try {
      return await this.coursRepository.save(cours);
    } 
    catch (error: any) {
  if (error.code === '23P01') {
        throw new ConflictException(
          'Conflit : le formateur, la salle ou le groupe est déjà occupé sur ce créneau.',
        );
      }
      throw error;
    }
  }

  async remove(id: number) {
    const cours = await this.findOne(id);
    await this.coursRepository.remove(cours);

    return { message: 'Cours supprimé avec succès.' };
  }

  private async verifierCapacite(
  salleId: number,
  groupeId: number,
) {
  const resultat = await this.coursRepository.query(
    `SELECT s.capacite, g.effectif
     FROM salle s
     CROSS JOIN groupe g
     WHERE s.id = $1 AND g.id = $2`,
    [salleId, groupeId],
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