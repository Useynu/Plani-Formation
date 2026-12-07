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

import { FormateursService } from './formateurs.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('formateurs')
export class FormateursController {

  constructor(private readonly formateursService: FormateursService) {}

  // Récupérer tous les formateurs
  @Get()
  afficherFormateurs() {
    return this.formateursService.afficherFormateurs();
  }

  // Récupérer un formateur par son ID
  @Get(':id')
  afficherFormateur(@Param('id') id: string) {
    return this.formateursService.afficherFormateur(Number(id));
  }

  // Ajouter un nouveau formateur
  @Post()
  ajouterFormateur(@Body() formateur: any) {
    return this.formateursService.ajouterFormateur(formateur);
  }

  // Modifier un formateur
  @Patch(':id')
  modifierFormateur(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any,
  ) {
    return this.formateursService.modifierFormateur(
      Number(id),
      nouvellesDonnees,
    );
  }

  // Supprimer un formateur
  @Delete(':id')
  supprimerFormateur(@Param('id') id: string) {
    return this.formateursService.supprimerFormateur(Number(id));
  }
}