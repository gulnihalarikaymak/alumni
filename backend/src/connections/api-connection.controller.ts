import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Req, UnauthorizedException } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import type { User } from '../users/user.model';
import { ErrorResponse } from '../users/user.dto';
import { AnswerConnectionDto, ConnectionResponse, SendConnectionDto } from './connection.dto';
import { Connection, ConnectionsService } from './connections.service';

// JSON API of connection requests. Path: /api/connections, set in app.routes.ts.
// Needs a login (not in PUBLIC_API). Every route acts for req.user only.
@ApiTags('connections')
@Controller()
export class ApiConnectionController {
  constructor(private readonly connectionsService: ConnectionsService) {}

  @Get()
  @ApiOperation({ summary: 'My connection requests', description: 'sent and received, newest first' })
  @ApiOkResponse({ type: [ConnectionResponse] })
  list(@Req() req: Request): Promise<Connection[]> {
    return this.connectionsService.list(viewer(req));
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Send a connection request to an alumnus' })
  @ApiBody({ type: SendConnectionDto })
  @ApiCreatedResponse({ type: ConnectionResponse })
  @ApiBadRequestResponse({ type: ErrorResponse, description: 'invalid body, or a request to yourself' })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'no such approved alumnus' })
  @ApiConflictResponse({ type: ErrorResponse, description: 'a request between you two already exists' })
  send(@Req() req: Request, @Body() body: unknown): Promise<Connection> {
    return this.connectionsService.send(viewer(req), body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Accept or decline a request sent to me' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: AnswerConnectionDto })
  @ApiOkResponse({ type: ConnectionResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'not a request sent to me' })
  @ApiConflictResponse({ type: ErrorResponse, description: 'already answered' })
  answer(@Req() req: Request, @Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<Connection> {
    return this.connectionsService.answer(viewer(req), id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Withdraw my pending request, or end a connection' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'not one of my requests' })
  @ApiConflictResponse({ type: ErrorResponse, description: 'a declined request, or a pending one sent to me' })
  remove(@Req() req: Request, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.connectionsService.remove(viewer(req), id);
  }
}

// AuthMiddleware already answers 401 without a login; this keeps the type safe
function viewer(req: Request): User {
  if (!req.user) throw new UnauthorizedException('Log in to see your connections');
  return req.user;
}
