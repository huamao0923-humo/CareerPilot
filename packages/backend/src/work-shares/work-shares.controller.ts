// Path: src/work-shares/work-shares.controller.ts
import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WorkSharesService } from './work-shares.service'; // ✅ 修正路徑：同層級引用
import { CreateWorkShareDto } from './dto/create-work-share.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('work-shares')
export class WorkSharesController {
  constructor(private readonly workSharesService: WorkSharesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createWorkShareDto: CreateWorkShareDto, @Request() req) {
    return this.workSharesService.create(createWorkShareDto, req.user);
  }

  @Get()
  findAll() {
    return this.workSharesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workSharesService.findOne(+id);
  }
}