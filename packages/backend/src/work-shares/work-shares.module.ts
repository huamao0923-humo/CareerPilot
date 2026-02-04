// Path: src/work-shares/work-shares.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkSharesService } from './work-shares.service';
import { WorkSharesController } from './work-shares.controller';
import { WorkShare } from './entities/work-share.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkShare])],
  controllers: [WorkSharesController],
  providers: [WorkSharesService],
  exports: [WorkSharesService],
})
export class WorkSharesModule {}