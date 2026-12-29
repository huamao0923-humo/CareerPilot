import { Module } from '@nestjs/common';
import { EditorialModule } from '../editorial/editorial.module';
import { AdminQaController } from './admin-qa.controller';
import { AdminQaService } from './admin-qa.service';
import { MyQaController, RoleQaController } from './qa.controller';
import { QaService } from './qa.service';

@Module({
  imports: [EditorialModule],
  controllers: [RoleQaController, MyQaController, AdminQaController],
  providers: [QaService, AdminQaService],
  exports: [AdminQaService],
})
export class QaModule {}
