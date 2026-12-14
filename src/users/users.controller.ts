import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiExtraModels, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { ParsePositiveIntPipe } from '../common/http/parse-positive-int.pipe.js';
import { PageQueryDto } from '../common/page-query.dto.js';
import { paginate } from '../common/page.js';
import { ApiPageResponse, ApiProblemResponses } from '../common/api/api-docs.decorators.js';
import { UserEntity } from './user.entity.js';
import type { User } from './user.model.js';
import { UsersService } from './users.service.js';

@Controller('users')
@ApiTags('users')
@ApiBearerAuth()
@ApiExtraModels(UserEntity)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles('admin')
  @Get()
  @ApiOperation({ summary: 'Отримати сторінку користувачів' })
  @ApiPageResponse(UserEntity, 'Сторінка користувачів')
  @ApiProblemResponses(401, 403, 422)
  listUsers(@Query() page: PageQueryDto) {
    return paginate(this.users.findAll(), page.page ?? 1, page.pageSize ?? 10);
  }

  /** Статичний маршрут оголошено ДО параметризованого :userId. */
  @Get('me')
  @ApiOperation({ summary: 'Отримати поточного користувача' })
  @ApiOkResponse({ type: UserEntity })
  @ApiProblemResponses(401)
  getCurrentUser(@CurrentUser() user: User) {
    return user;
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Отримати користувача за ідентифікатором' })
  @ApiOkResponse({ type: UserEntity })
  @ApiProblemResponses(400, 401, 404)
  getUser(@Param('userId', ParsePositiveIntPipe) userId: number) {
    return this.users.findOne(userId);
  }
}
