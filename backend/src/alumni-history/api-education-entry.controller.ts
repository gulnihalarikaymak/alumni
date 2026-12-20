import { Body, Controller, Delete, HttpCode, Param, ParseIntPipe, Post, Put, Req, UnauthorizedException } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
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
import { EducationEntryBody, EducationEntryResponse } from './alumni-history.dto';
import { EducationEntry } from './alumni-history.model';
import { AlumniHistoryService } from './alumni-history.service';

// JSON API for the logged-in alumnus's own education history. Path: /api/account/education-entries,
// set in app.routes.ts. There is no user id in the URL: it is always req.user.
// The list itself comes with GET /api/account.
@ApiTags('account')
@Controller('education-entries')
export class ApiEducationEntryController {
  constructor(private readonly historyService: AlumniHistoryService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Add to my education history (ALUMNI)' })
  @ApiBody({ type: EducationEntryBody })
  @ApiCreatedResponse({ type: EducationEntryResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'not an alumnus' })
  add(@Req() req: Request, @Body() body: unknown): Promise<EducationEntry> {
    return this.historyService.addDegree(viewer(req), body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace one entry of my education history (ALUMNI)', description: 'every field is required' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: EducationEntryBody })
  @ApiOkResponse({ type: EducationEntryResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'not an alumnus' })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'no such entry in my history' })
  replace(@Req() req: Request, @Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<EducationEntry> {
    return this.historyService.replaceDegree(viewer(req), id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete one entry of my education history (ALUMNI)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'not an alumnus' })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'no such entry in my history' })
  remove(@Req() req: Request, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.historyService.removeDegree(viewer(req), id);
  }
}

// AuthMiddleware already answers 401 without a login; this keeps the type safe
function viewer(req: Request): User {
  if (!req.user) throw new UnauthorizedException('Log in to change your history');
  return req.user;
}
