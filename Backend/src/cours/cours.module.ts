import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoursService } from './cours.service.js';
import { CoursController } from './cours.controller.js';
import { Cour } from './entities/cour.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Cour])],
  controllers: [CoursController],
  providers: [CoursService],
})
export class CoursModule {}