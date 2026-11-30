import {Controller,Get,Post,Body,Patch,Param, Delete,Query,} from '@nestjs/common';
import { CoursService } from './cours.service.js';
import { CreateCourDto } from './dto/create-cour.dto.js';
import { UpdateCourDto } from './dto/update-cour.dto.js';

@Controller('cours')
export class CoursController {
  constructor(private readonly coursService: CoursService) {}

@Get('planning')
findPlanning(
  @Query('debut') debut: string,
  @Query('fin') fin: string,
) {
  return this.coursService.findPlanning(debut, fin);
}
  @Post()
  create(@Body() createCourDto: CreateCourDto) {
    return this.coursService.create(createCourDto);
  }

  @Get()
  findAll() {
    return this.coursService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourDto: UpdateCourDto) {
    return this.coursService.update(+id, updateCourDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.coursService.remove(+id);
  }
}
