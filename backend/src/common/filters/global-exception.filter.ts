import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // 1. หาค่า Status Code
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // 2. ดึงข้อความ Error ออกมา
    const errorResponse =
      exception instanceof HttpException
        ? (exception.getResponse() as Record<string, unknown> | string)
        : { message: 'Internal server error' };

    // Console Log ดู Error จริงบนฝั่ง Server เท่านั้น (ป้องกันหลุดส่งไป Client)
    if (status === Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      console.error(exception);
    }

    let message: string | string[] = 'Internal server error';

    if (typeof errorResponse === 'string') {
      message = errorResponse;
    } else if (
      errorResponse &&
      typeof errorResponse === 'object' &&
      'message' in errorResponse
    ) {
      message = errorResponse.message as string | string[];
    }

    const errorsArray: string[] = Array.isArray(message) ? message : [message];

    // 3. ปรับให้ออกเป็น Schema ที่ตกลงกันไว้
    response.status(status).json({
      success: false,
      statusCode: status,
      message: errorsArray[0], // ยก error ตัวแรกมาเป็นข้อความหลัก
      errors: errorsArray.length > 1 ? errorsArray : null, // ถ้าเป็นเรื่อง Validation Error ค่อยพ่น Array
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
