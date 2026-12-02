import { BadRequestException, Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Holiday, HolidaysService } from './holidays.service';

const FIRST_YEAR = 2000;
const LAST_YEAR = 2100;

// GET /api/holidays/:year: Türkiye's public holidays (path set in app.routes.ts).
// Public, like the events it is shown with. The events pages use it to mark an
// event that falls on a holiday; it never blocks anything.
@ApiTags('holidays')
@Controller()
export class ApiHolidayController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Get(':year')
  @ApiOperation({
    summary: "Türkiye's public holidays in a year (from Nager.Date)",
    description: 'available is false, with an empty list, when Nager.Date cannot be reached',
  })
  @ApiParam({ name: 'year', type: Number, example: 2027 })
  @ApiOkResponse({ description: '{ year, available, holidays: [{ date, localName, name, tentative }] }' })
  async forYear(
    @Param('year', ParseIntPipe) year: number,
  ): Promise<{ year: number; available: boolean; holidays: Holiday[] }> {
    if (year < FIRST_YEAR || year > LAST_YEAR) {
      throw new BadRequestException([`year must be from ${FIRST_YEAR} to ${LAST_YEAR}`]);
    }
    const holidays = await this.holidaysService.forYear(year);
    return { year, available: holidays !== null, holidays: holidays ?? [] };
  }
}
