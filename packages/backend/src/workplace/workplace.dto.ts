import type {
  SaveWorkplace,
  WorkplaceAnswer,
  WorkplaceEmployment,
} from '@careerpilot/shared';
import { applyDecorators } from '@nestjs/common';
import { IsIn, IsOptional } from 'class-validator';
import { WORKPLACE_ANSWERS, WORKPLACE_EMPLOYMENTS } from '../common/enums';

const IsAnswer = () =>
  applyDecorators(
    IsOptional(),
    IsIn(WORKPLACE_ANSWERS, { message: '回答的選項不正確' }),
  );

/** 至少回答一題，由 WorkplaceService 檢查 */
export class SaveWorkplaceDto implements SaveWorkplace {
  @IsIn(WORKPLACE_EMPLOYMENTS, { message: '請選擇在職或已離職' })
  employment: WorkplaceEmployment;

  @IsAnswer()
  afterHours?: WorkplaceAnswer;

  @IsAnswer()
  leave?: WorkplaceAnswer;

  @IsAnswer()
  voice?: WorkplaceAnswer;

  @IsAnswer()
  raise?: WorkplaceAnswer;

  @IsAnswer()
  criteria?: WorkplaceAnswer;

  @IsAnswer()
  transfer?: WorkplaceAnswer;

  @IsAnswer()
  mentor?: WorkplaceAnswer;

  @IsAnswer()
  hours?: WorkplaceAnswer;

  @IsAnswer()
  funding?: WorkplaceAnswer;

  @IsAnswer()
  bond?: WorkplaceAnswer;
}
