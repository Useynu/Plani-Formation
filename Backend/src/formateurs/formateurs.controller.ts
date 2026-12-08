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

import { FormateursService } from './formateurs.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('formateurs')
export class FormateursController {
  constructor(
    private readonly formateursService: FormateursService,
  ) {}

  // Récupérer les formateurs de l'utilisateur connecté
  @Get()
  afficherFormateurs(@Req() req: any) {
    return this.formateursService.afficherFormateurs(
      req.user.userId,
    );
  }

  // Récupérer un formateur appartenant à l'utilisateur connecté
  @Get(':id')
  afficherFormateur(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.formateursService.afficherFormateur(
      Number(id),
      req.user.userId,
    );
  }

  // Ajouter un formateur à l'utilisateur connecté
  @Post()
  ajouterFormateur(
    @Body() formateur: any,
    @Req() req: any,
  ) {
    return this.formateursService.ajouterFormateur(
      formateur,
      req.user.userId,
    );
  }

  // Modifier un formateur appartenant à l'utilisateur connecté
  @Patch(':id')
  modifierFormateur(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any,
    @Req() req: any,
  ) {
    return this.formateursService.modifierFormateur(
      Number(id),
      nouvellesDonnees,
      req.user.userId,
    );
  }

  // Supprimer un formateur appartenant à l'utilisateur connecté
  @Delete(':id')
  supprimerFormateur(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.formateursService.supprimerFormateur(
      Number(id),
      req.user.userId,
    );
  }
}