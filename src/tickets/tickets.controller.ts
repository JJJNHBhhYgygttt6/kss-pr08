import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth, ApiExtension, ApiExtraModels, ApiNoContentResponse,
  ApiOkResponse, ApiOperation, ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { ParsePositiveIntPipe } from '../common/http/parse-positive-int.pipe.js';
import { PageQueryDto } from '../common/page-query.dto.js';
import { ApiCreatedWithLocation, ApiPageResponse, ApiProblemResponses } from '../common/api/api-docs.decorators.js';
import { CommentEntity } from './comment.entity.js';
import { TicketEntity } from './ticket.entity.js';
import type { User } from '../users/user.model.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { TicketsQueryDto } from './dto/tickets-query.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
@ApiTags('tickets')
@ApiBearerAuth()
@ApiExtraModels(TicketEntity, CommentEntity)
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати сторінку заявок із фільтрами' })
  @ApiPageResponse(TicketEntity, 'Сторінка заявок')
  @ApiProblemResponses(401, 422)
  listTickets(@Query() query: TicketsQueryDto) {
    return this.tickets.findAll(query);
  }

  @Get(':ticketId')
  @ApiOperation({ summary: 'Отримати заявку за ідентифікатором' })
  @ApiOkResponse({ type: TicketEntity })
  @ApiProblemResponses(400, 401, 404)
  getTicket(@Param('ticketId', ParsePositiveIntPipe) ticketId: number) {
    return this.tickets.findOne(ticketId);
  }

  @Post()
  @ApiOperation({ summary: 'Створити заявку' })
  @ApiCreatedWithLocation(TicketEntity, 'Заявку створено')
  @ApiProblemResponses(401, 403, 422)
  async createTicket(
    @Body() dto: CreateTicketDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ticket = await this.tickets.create(dto, user);
    res.location(`/api/v1/tickets/${ticket.id}`);
    return ticket;
  }

  @Patch(':ticketId')
  @ApiOperation({ summary: 'Частково оновити заявку' })
  @ApiOkResponse({ type: TicketEntity })
  @ApiProblemResponses(400, 401, 403, 404, 422)
  updateTicket(
    @Param('ticketId', ParsePositiveIntPipe) ticketId: number,
    @Body() dto: UpdateTicketDto,
    @CurrentUser() user: User,
  ) {
    return this.tickets.update(ticketId, dto, user);
  }

  @Roles('teacher', 'admin')
  @Post(':ticketId/status')
  @ApiOperation({ summary: 'Змінити стан заявки' })
  @ApiExtension('x-kss-action', true)
  @ApiOkResponse({ type: TicketEntity })
  @ApiProblemResponses(401, 404, 409, 422)
  @HttpCode(200)
  changeTicketStatus(
    @Param('ticketId', ParsePositiveIntPipe) ticketId: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.tickets.changeStatus(ticketId, dto.status);
  }

  @Roles('admin')
  @Delete(':ticketId')
  @ApiOperation({ summary: 'Видалити заявку' })
  @ApiNoContentResponse({ description: 'Заявку видалено' })
  @ApiProblemResponses(401, 403, 404)
  @HttpCode(204)
  deleteTicket(@Param('ticketId', ParsePositiveIntPipe) ticketId: number) {
    return this.tickets.remove(ticketId);
  }

  @Get(':ticketId/comments')
  @ApiTags('comments')
  @ApiOperation({ summary: 'Отримати сторінку коментарів заявки' })
  @ApiPageResponse(CommentEntity, 'Сторінка коментарів')
  @ApiProblemResponses(401, 404, 422)
  listTicketComments(
    @Param('ticketId', ParsePositiveIntPipe) ticketId: number,
    @Query() page: PageQueryDto,
  ) {
    return this.tickets.findComments(ticketId, page);
  }

  @Get(':ticketId/comments/:commentId')
  @ApiTags('comments')
  @ApiOperation({ summary: 'Отримати коментар заявки' })
  @ApiOkResponse({ type: CommentEntity })
  @ApiProblemResponses(400, 401, 404)
  getTicketComment(
    @Param('ticketId', ParsePositiveIntPipe) ticketId: number,
    @Param('commentId', ParsePositiveIntPipe) commentId: number,
  ) {
    return this.tickets.findComment(ticketId, commentId);
  }

  @Post(':ticketId/comments')
  @ApiTags('comments')
  @ApiOperation({ summary: 'Додати коментар до заявки' })
  @ApiCreatedWithLocation(CommentEntity, 'Коментар створено')
  @ApiProblemResponses(401, 404, 422)
  async createTicketComment(
    @Param('ticketId', ParsePositiveIntPipe) ticketId: number,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const comment = await this.tickets.addComment(ticketId, dto, user);
    res.location(`/api/v1/tickets/${ticketId}/comments/${comment.id}`);
    return comment;
  }
}
