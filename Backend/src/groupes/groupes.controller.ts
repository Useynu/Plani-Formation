import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards} from '@nestjs/common';
import { GroupesService } from './groupes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('groupes')
export class GroupesController {

  constructor(private readonly groupesService: GroupesService) {}

  // AFFICHER LES GROUPES (READ)
  @Get()
  afficherGroupes() {
    return this.groupesService.afficherGroupes();
  }
  // CONSULTER UN GROUPE PAR SON ID
@Get(':id')
afficherGroupe(@Param('id') id: string) {
  return this.groupesService.afficherGroupe(Number(id));
}
  // AJOUTER UN GROUPE (CREATE)
  @Post()
  ajouterGroupe(@Body() groupe: any) {
    return this.groupesService.ajouterGroupe(groupe);
  }

  // MODIFIER UN GROUPE (UPDATE)
  @Patch(':id')
  modifierGroupe(
    @Param('id') id: string,
    @Body() nouvellesDonnees: any
  ) {
    return this.groupesService.modifierGroupe(
      Number(id),
      nouvellesDonnees
    );
  }

  // SUPPRIMER UN GROUPE (DELETE)
  @Delete(':id')
  supprimerGroupe(@Param('id') id: string) {
    return this.groupesService.supprimerGroupe(Number(id));
  }
}