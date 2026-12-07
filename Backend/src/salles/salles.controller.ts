import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { SallesService } from './salles.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('salles')
export class SallesController {
  constructor(private readonly sallesService: SallesService) {}

  // Afficher toutes les salles
  @Get()
  afficherSalles() {
    return this.sallesService.afficherSalles();
  }

  // Consulter une salle par son ID
  @Get(':id')
  afficherSalle(@Param('id') id: string) {
    return this.sallesService.afficherSalle(Number(id));
  }

  // Ajouter une salle
  @Post()
  ajouterSalle(@Body() salle: any) {
    return this.sallesService.ajouterSalle(salle);
  }

  // Modifier une salle
  @Patch(':id')
  modifierSalle(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any,
  ) {
    return this.sallesService.modifierSalle(
      Number(id),
      nouvellesDonnees,
    );
  }

  // Supprimer une salle
  @Delete(':id')
  supprimerSalle(@Param('id') id: string) {
    return this.sallesService.supprimerSalle(Number(id));
  }
}