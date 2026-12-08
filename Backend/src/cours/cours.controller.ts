import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';

import { CoursService } from './cours.service.js';
import { CreateCourDto } from './dto/create-cour.dto.js';
import { UpdateCourDto } from './dto/update-cour.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('cours')
export class CoursController {
  constructor(private readonly coursService: CoursService) {}

  // AFFICHER LE PLANNING DE L'UTILISATEUR
  @Get('planning')
  findPlanning(
    @Query('debut') debut: string,
    @Query('fin') fin: string,
    @Req() req: any,
  ) {
    return this.coursService.findPlanning(
      debut,
      fin,
      req.user.userId,
    );
  }

  // AJOUTER UN COURS
  @Post()
  create(
    @Body() createCourDto: CreateCourDto,
    @Req() req: any,
  ) {
    return this.coursService.create(
      createCourDto,
      req.user.userId,
    );
  }

  // AFFICHER TOUS LES COURS DE L'UTILISATEUR
  @Get()
  findAll(@Req() req: any) {
    return this.coursService.findAll(req.user.userId);
  }

  // CONSULTER UN COURS
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.coursService.findOne(
      Number(id),
      req.user.userId,
    );
  }

  // MODIFIER UN COURS
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCourDto: UpdateCourDto,
    @Req() req: any,
  ) {
    return this.coursService.update(
      Number(id),
      updateCourDto,
      req.user.userId,
    );
  }

  // SUPPRIMER UN COURS
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.coursService.remove(
      Number(id),
      req.user.userId,
    );
  }
}