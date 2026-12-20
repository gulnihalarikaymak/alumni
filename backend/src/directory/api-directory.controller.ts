import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponse } from '../users/user.dto';
import { DirectoryEntryResponse, DirectoryPersonResponse } from './directory.dto';
import { DirectoryEntry, DirectoryPerson } from './directory.model';
import { DirectoryService } from './directory.service';

// JSON API of the alumni directory. Path: /api/directory, set in app.routes.ts.
// Needs a login: it is not in PUBLIC_API (access-rules.ts).
@ApiTags('directory')
@Controller()
export class ApiDirectoryController {
  constructor(private readonly directoryService: DirectoryService) {}

  @Get()
  @ApiOperation({
    summary: 'Search the alumni directory',
    description: 'Approved alumni, newest graduates first. No e-mail addresses. Without q and year it lists everyone.',
  })
  @ApiQuery({ name: 'q', required: false, description: 'name, city, company, position, institution or degree' })
  @ApiQuery({ name: 'year', required: false, type: Number, example: 2017, description: 'graduation year' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 6, description: 'at most this many, 1 to 50' })
  @ApiOkResponse({ type: [DirectoryEntryResponse] })
  @ApiBadRequestResponse({ type: ErrorResponse, description: 'q is too long or year is not a graduation year' })
  @ApiUnauthorizedResponse({ type: ErrorResponse, description: 'not logged in' })
  search(@Query() query: Record<string, unknown>): Promise<DirectoryEntry[]> {
    return this.directoryService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: "One alumnus's directory page", description: 'the same fields, plus every job (career)' })
  @ApiParam({ name: 'id', type: Number, example: 3, description: 'the alumni profile id from the search' })
  @ApiOkResponse({ type: DirectoryPersonResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'no such alumnus, or the account is not approved' })
  @ApiUnauthorizedResponse({ type: ErrorResponse, description: 'not logged in' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DirectoryPerson> {
    return this.directoryService.findOne(id);
  }
}
