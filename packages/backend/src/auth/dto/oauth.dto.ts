import type {
  OAuthCallbackInput,
  OAuthCompleteInput,
} from '@careerpilot/shared';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { EmailDto } from './auth.dto';

export class OAuthCallbackDto implements OAuthCallbackInput {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  code: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nonce: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  codeVerifier: string;
}

export class OAuthCompleteDto extends EmailDto implements OAuthCompleteInput {
  @IsString()
  @IsNotEmpty({ message: '登入已逾時，請重新登入' })
  @MaxLength(2000, { message: '登入已逾時，請重新登入' })
  ticket: string;
}
