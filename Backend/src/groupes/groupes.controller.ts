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

import { GroupesService } from './groupes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('groupes')
export class GroupesController {
  constructor(private readonly groupesService: GroupesService) {}

  // AFFICHER LES GROUPES DE L'UTILISATEUR CONNECTÉ
  @Get()
  afficherGroupes(@Req() req: any) {
    return this.groupesService.afficherGroupes(req.user.userId);
  }

  // CONSULTER UN GROUPE
  @Get(':id')
  afficherGroupe(@Param('id') id: string, @Req() req: any) {
    return this.groupesService.afficherGroupe(
      Number(id),
      req.user.userId,
    );
  }

  // AJOUTER UN GROUPE
  @Post()
  ajouterGroupe(@Body() groupe: any, @Req() req: any) {
    return this.groupesService.ajouterGroupe(
      groupe,
      req.user.userId,
    );
  }

  // MODIFIER UN GROUPE
  @Patch(':id')
  modifierGroupe(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any,
    @Req() req: any,
  ) {
    return this.groupesService.modifierGroupe(
      Number(id),
      nouvellesDonnees,
      req.user.userId,
    );
  }

  // SUPPRIMER UN GROUPE
  @Delete(':id')
  supprimerGroupe(@Param('id') id: string, @Req() req: any) {
    return this.groupesService.supprimerGroupe(
      Number(id),
      req.user.userId,
    );
  }
}