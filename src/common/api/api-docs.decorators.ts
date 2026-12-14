import { applyDecorators, type Type } from '@nestjs/common';
import { ApiCreatedResponse, ApiExtraModels, ApiOkResponse, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ProblemDetailsEntity } from './problem-details.entity.js';

export function ApiProblemResponses(...codes: number[]): MethodDecorator {
  return applyDecorators(ApiExtraModels(ProblemDetailsEntity), ...codes.map((status) => ApiResponse({
    status,
    content: { 'application/problem+json': { schema: { $ref: getSchemaPath(ProblemDetailsEntity) } } },
  })));
}

export function ApiPageResponse(model: Type<unknown>, description: string): MethodDecorator {
  return applyDecorators(ApiExtraModels(model), ApiOkResponse({
    description,
    schema: {
      type: 'object', required: ['items', 'page', 'pageSize', 'total'],
      properties: {
        items: { type: 'array', items: { $ref: getSchemaPath(model) } },
        page: { type: 'integer', minimum: 1 }, pageSize: { type: 'integer', minimum: 1, maximum: 50 }, total: { type: 'integer', minimum: 0 },
      },
    },
  }));
}

export function ApiCreatedWithLocation(model: Type<unknown>, description: string): MethodDecorator {
  return applyDecorators(ApiExtraModels(model), ApiCreatedResponse({
    description, type: model,
    headers: { Location: { description: 'URI створеного ресурсу', schema: { type: 'string', format: 'uri-reference' } } },
  }));
}
