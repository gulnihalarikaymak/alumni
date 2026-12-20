import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AlumniHistoryModel } from './alumni-history.model';
import { AlumniHistoryService } from './alumni-history.service';
import { ApiCareerEntryController } from './api-career-entry.controller';
import { ApiEducationEntryController } from './api-education-entry.controller';

// An alumnus's own career and education history. Mounted under /api/account in
// app.routes.ts (/api/account/career-entries, /api/account/education-entries); needs a login.
@Module({
  imports: [PrismaModule],
  controllers: [ApiCareerEntryController, ApiEducationEntryController],
  providers: [AlumniHistoryService, AlumniHistoryModel],
  exports: [AlumniHistoryModel], // GET /api/account lists the history (AccountService)
})
export class ApiAlumniHistoryModule {}
