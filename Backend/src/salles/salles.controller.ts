import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';

import { SallesService } from './salles.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('salles')
export class SallesController {
  constructor(
    private readonly sallesService: SallesService,
  ) {}

  // Afficher uniquement les salles de l'utilisateur connecté
  @Get()
  afficherSalles(@Req() req: any) {
    return this.sallesService.afficherSalles(
      req.user.userId,
    );
  }

  // Consulter une salle appartenant à l'utilisateur connecté
  @Get(':id')
  afficherSalle(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.sallesService.afficherSalle(
      Number(id),
      req.user.userId,
    );
  }

  // Ajouter une salle à l'utilisateur connecté
  @Post()
  ajouterSalle(
    @Body() salle: any,
    @Req() req: any,
  ) {
    return this.sallesService.ajouterSalle(
      salle,
      req.user.userId,
    );
  }

  // Modifier une salle appartenant à l'utilisateur connecté
  @Patch(':id')
  modifierSalle(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any,
    @Req() req: any,
  ) {
    return this.sallesService.modifierSalle(
      Number(id),
      nouvellesDonnees,
      req.user.userId,
    );
  }

  // Supprimer une salle appartenant à l'utilisateur connecté
  @Delete(':id')
  supprimerSalle(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.sallesService.supprimerSalle(
      Number(id),
      req.user.userId,
    );
  }
}