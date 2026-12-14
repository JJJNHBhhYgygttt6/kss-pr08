import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject, type OperationObject, type ResponseObject, type SchemaObject } from '@nestjs/swagger';
import { readFileSync } from 'node:fs';

const statusNames: Record<string, string> = {
  '400': 'Некоректний запит', '401': 'Потрібна автентифікація',
  '403': 'Недостатньо прав', '404': 'Ресурс не знайдено',
  '409': 'Конфлікт стану', '422': 'Помилка перевірки даних',
};
const pageSchema: SchemaObject = {
  type: 'object',
  required: ['items', 'page', 'pageSize', 'total'],
  properties: {
    items: { type: 'array', items: { type: 'object', additionalProperties: true } },
    page: { type: 'integer', minimum: 1 },
    pageSize: { type: 'integer', minimum: 1, maximum: 50 },
    total: { type: 'integer', minimum: 0 },
  },
};

interface ExtendedOperation extends OperationObject { 'x-kss-action'?: boolean }

function packageVersion(): string {
  const packageJson = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  return packageJson.version;
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Helpdesk API – служба технічної підтримки коледжу')
    .setDescription('REST API для роботи із заявками служби технічної підтримки.')
    .setVersion(packageVersion())
    .addServer('http://localhost:3000/api/v1', 'Локальний сервер розробки')
    .addBearerAuth({ type: 'http', scheme: 'bearer', description: 'Токен з POST /auth/login' }, 'bearer')
    .addSecurityRequirements('bearer')
    .addTag('auth', 'Автентифікація')
    .addTag('tickets', 'Заявки та їх життєвий цикл')
    .addTag('comments', 'Коментарі до заявок')
    .addTag('users', 'Користувачі системи')
    .build();
  const doc = SwaggerModule.createDocument(app, config, {
    ignoreGlobalPrefix: true,
    operationIdFactory: (_controllerKey, methodKey) => methodKey,
  });
  doc.tags = [
    { name: 'auth', description: 'Автентифікація' },
    { name: 'tickets', description: 'Заявки та їх життєвий цикл' },
    { name: 'comments', description: 'Коментарі до заявок' },
    { name: 'users', description: 'Користувачі системи' },
  ];
  doc.components ??= {};
  doc.components.schemas ??= {};
  doc.components.schemas.ProblemDetailsEntity ??= {
    type: 'object', required: ['type', 'title', 'status'],
    properties: { type: { type: 'string' }, title: { type: 'string' }, status: { type: 'integer' }, detail: { type: 'string' }, instance: { type: 'string' }, requestId: { type: 'string' } },
  };
  doc.components.schemas.TicketEntity ??= {
    type: 'object', required: ['id', 'title', 'status', 'priority', 'authorId', 'assigneeId', 'createdAt', 'updatedAt', 'tags'],
    properties: {
      id: { type: 'integer' }, title: { type: 'string', maxLength: 80 }, description: { type: 'string', maxLength: 500 },
      status: { type: 'string', enum: ['open', 'in_progress', 'resolved', 'closed'] }, priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
      authorId: { type: 'integer' }, assigneeId: { type: 'integer', nullable: true }, createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }, tags: { type: 'array', items: { type: 'string' } },
    },
  };
  doc.components.schemas.CommentEntity ??= {
    type: 'object', required: ['id', 'ticketId', 'authorId', 'text', 'createdAt'],
    properties: { id: { type: 'integer' }, ticketId: { type: 'integer' }, authorId: { type: 'integer' }, text: { type: 'string' }, createdAt: { type: 'string', format: 'date-time' } },
  };
  doc.components.schemas.UserEntity ??= {
    type: 'object', required: ['id', 'fullName', 'email', 'role'],
    properties: { id: { type: 'integer' }, fullName: { type: 'string' }, email: { type: 'string', format: 'email' }, role: { type: 'string', enum: ['student', 'teacher', 'admin'] } },
  };
  doc.components.schemas.TokenEntity ??= {
    type: 'object', required: ['accessToken', 'tokenType', 'expiresIn', 'user'],
    properties: { accessToken: { type: 'string', format: 'uuid' }, tokenType: { type: 'string', enum: ['Bearer'] }, expiresIn: { type: 'integer' }, user: { $ref: '#/components/schemas/UserEntity' } },
  };
  delete doc.paths['/health'];
  const ids: Record<string, string> = {
    'GET /tickets': 'listTickets', 'GET /tickets/{ticketId}': 'getTicket',
    'POST /tickets': 'createTicket', 'PATCH /tickets/{ticketId}': 'updateTicket',
    'POST /tickets/{ticketId}/status': 'changeTicketStatus',
    'DELETE /tickets/{ticketId}': 'deleteTicket',
    'GET /tickets/{ticketId}/comments': 'listTicketComments',
    'GET /tickets/{ticketId}/comments/{commentId}': 'getTicketComment',
    'POST /tickets/{ticketId}/comments': 'createTicketComment',
    'GET /users': 'listUsers', 'GET /users/me': 'getCurrentUser',
    'GET /users/{userId}': 'getUser', 'POST /auth/login': 'login',
  };
  const methods = ['get', 'post', 'patch', 'delete'] as const;
  for (const [path, pathItem] of Object.entries(doc.paths)) {
    for (const method of methods) {
      const operation = pathItem[method] as ExtendedOperation | undefined;
      if (!operation) continue;
      const key = `${method.toUpperCase()} ${path}`;
      operation.operationId = ids[key] ?? operation.operationId ?? method + path.replace(/[^a-zA-Z0-9]+/g, '_');
      operation.summary = operation.summary || operation.operationId;
      operation.tags = [path.startsWith('/users') ? 'users' : path.startsWith('/auth') ? 'auth' : path.includes('/comments') ? 'comments' : 'tickets'];
      operation.responses ??= {};
      for (const [code, description] of Object.entries(statusNames)) {
        operation.responses[code] = {
          description,
          content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/ProblemDetailsEntity' } } },
        };
      }
      operation.responses['500'] ??= {
        description: 'Внутрішня помилка сервера',
        content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/ProblemDetailsEntity' } } },
      };
      if (key === 'POST /auth/login') {
        operation.security = [];
        operation['x-kss-action'] = true;
      } else if (key === 'POST /tickets/{ticketId}/status') {
        operation['x-kss-action'] = true;
        operation.responses['200'] ??= { description: 'Стан заявки змінено' };
      }
      if (method === 'post' && !operation['x-kss-action']) {
        const existing = operation.responses['201'];
        const response: ResponseObject = existing && 'description' in existing ? existing : { description: 'Ресурс створено' };
        operation.responses['201'] = { ...response, headers: { ...response.headers, Location: { description: 'Адреса нового ресурсу', schema: { type: 'string' } } } };
      }
      if (method === 'delete') operation.responses['204'] ??= { description: 'Ресурс видалено' };
      if (method === 'get' && (path === '/tickets' || path === '/users' || path.endsWith('/comments'))) {
        const itemSchema = path === '/users' ? 'UserEntity' : path.endsWith('/comments') ? 'CommentEntity' : 'TicketEntity';
        operation.responses['200'] = {
          description: 'Сторінка ресурсів',
          content: { 'application/json': { schema: {
            ...pageSchema,
            properties: { ...pageSchema.properties, items: { type: 'array', items: { $ref: `#/components/schemas/${itemSchema}` } } },
          } } },
        };
        operation.parameters ??= [];
        for (const [name, max, description] of [['page', 0, 'Номер сторінки (починаючи з 1)'], ['pageSize', 50, 'Кількість елементів на сторінці']] as const) {
          if (!operation.parameters.some((p) => 'name' in p && p.name === name)) operation.parameters.push({ name, in: 'query', required: false, description, schema: { type: 'integer', minimum: 1, ...(max ? { maximum: max } : {}), default: name === 'page' ? 1 : 10 } });
        }
      }
    }
  }
  return doc;
}

export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('api/docs', app, () => buildOpenApiDocument(app), { jsonDocumentUrl: 'api/docs-json' });
}
