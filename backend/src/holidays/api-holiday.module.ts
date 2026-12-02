import { Module } from '@nestjs/common';
import { ApiHolidayController } from './api-holiday.controller';
import { HolidaysService } from './holidays.service';

// Public holidays from Nager.Date (an outside service). Mounted at /api/holidays in app.routes.ts.
@Module({
  controllers: [ApiHolidayController],
  providers: [HolidaysService],
})
export class ApiHolidayModule {}
