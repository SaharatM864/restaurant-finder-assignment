import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiInternalServerErrorResponse,
  getSchemaPath,
  ApiExtraModels,
} from '@nestjs/swagger';

export function ApiStandardResponse<TModel extends Type<any>>(model: TModel) {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      description: 'Operation successful',
      schema: {
        allOf: [
          {
            properties: {
              success: {
                type: 'boolean',
                example: true,
              },
              statusCode: {
                type: 'number',
                example: 200,
              },
              message: {
                type: 'string',
                example: 'Operation successful',
              },
              data: {
                $ref: getSchemaPath(model),
              },
            },
          },
        ],
      },
    }),
    ApiBadRequestResponse({ description: 'Bad Request - Invalid input data' }),
    ApiUnauthorizedResponse({
      description: 'Unauthorized - Missing or invalid token',
    }),
    ApiInternalServerErrorResponse({ description: 'Internal Server Error' }),
  );
}

export function ApiStandardArrayResponse<TModel extends Type<any>>(
  model: TModel,
) {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      description: 'Operation successful',
      schema: {
        allOf: [
          {
            properties: {
              success: {
                type: 'boolean',
                example: true,
              },
              statusCode: {
                type: 'number',
                example: 200,
              },
              message: {
                type: 'string',
                example: 'Operation successful',
              },
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      },
    }),
    ApiBadRequestResponse({ description: 'Bad Request - Invalid input data' }),
    ApiUnauthorizedResponse({
      description: 'Unauthorized - Missing or invalid token',
    }),
    ApiInternalServerErrorResponse({ description: 'Internal Server Error' }),
  );
}
