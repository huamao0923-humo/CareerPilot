import type { ApiError } from '@careerpilot/shared';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

/** 所有錯誤都回傳合約中的 ApiError；未預期的錯誤不外洩細節。 */
@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toApiError(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(body.statusCode)
      .json(body);
  }

  private toApiError(exception: unknown): ApiError {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const response = exception.getResponse();
      const message =
        typeof response === 'string'
          ? response
          : (response as Partial<ApiError>).message;
      return { statusCode, message: message ?? exception.message };
    }
    // body-parser 的錯誤（例如內容過大）不是 HttpException
    const status = (exception as { status?: unknown } | null)?.status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return { statusCode: status, message: '請求格式不正確' };
    }
    this.logger.error(
      exception instanceof Error ? exception.stack : 'Unknown error',
    );
    return { statusCode: 500, message: '系統發生錯誤，請稍後再試' };
  }
}
