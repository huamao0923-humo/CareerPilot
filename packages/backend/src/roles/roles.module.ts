import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditorialModule } from '../editorial/editorial.module';
import { StatsModule } from '../stats/stats.module';
import { JobRole } from './job-role.entity';
import { OccupationWage } from './occupation-wage.entity';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([JobRole, OccupationWage]),
    StatsModule,
    EditorialModule,
  ],
  controllers: [RolesController],
  providers: [RolesService],
})
export class RolesModule {}
