import type { MyExperience, MyProfile } from '@careerpilot/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import { User } from '../users/user.entity';
import { SaveExperienceDto, SaveProfileDto } from './profile.dto';
import { ProfileService } from './profile.service';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get('profile')
  get(@CurrentUser() user: User): Promise<MyProfile> {
    return this.profile.get(user.id);
  }

  @Put('profile')
  save(
    @CurrentUser() user: User,
    @Body() body: SaveProfileDto,
  ): Promise<MyProfile> {
    return this.profile.save(user.id, body);
  }

  @Post('experiences')
  addExperience(
    @CurrentUser() user: User,
    @Body() body: SaveExperienceDto,
  ): Promise<MyExperience> {
    return this.profile.addExperience(user.id, body);
  }

  @Put('experiences/:id')
  updateExperience(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: SaveExperienceDto,
  ): Promise<MyExperience> {
    return this.profile.updateExperience(user.id, id, body);
  }

  @Delete('experiences/:id')
  @HttpCode(204)
  removeExperience(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
  ): Promise<void> {
    return this.profile.removeExperience(user.id, id);
  }
}
