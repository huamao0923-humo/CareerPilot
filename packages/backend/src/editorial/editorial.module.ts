import { Module } from '@nestjs/common';
import { AdminEditorialController } from './admin-editorial.controller';
import { AdminEditorialService } from './admin-editorial.service';
import { EditorialService } from './editorial.service';

@Module({
  controllers: [AdminEditorialController],
  providers: [EditorialService, AdminEditorialService],
  exports: [EditorialService],
})
export class EditorialModule {}
