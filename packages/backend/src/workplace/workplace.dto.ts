import type {
  CreateWorkplace,
  SaveWorkplace,
  WorkplaceAnswer,
  WorkplaceEmployment,
} from '@careerpilot/shared';
import { applyDecorators } from '@nestjs/common';
import { IsIn, IsOptional } from 'class-validator';
import { WORKPLACE_ANSWERS, WORKPLACE_EMPLOYMENTS } from '../common/enums';
import { IsText } from '../common/text';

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

export class CreateWorkplaceDto
  extends SaveWorkplaceDto
  implements CreateWorkplace
{
  @IsText(2, 200, { message: '公司名稱需為 2 到 200 字' })
  newCompanyName: string;
}
