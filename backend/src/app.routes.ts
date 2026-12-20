import { Routes } from '@nestjs/core';
import { ApiAccountModule } from './account/api-account.module';
import { ApiAdminModule } from './admin/api-admin.module';
import { ApiAlumniHistoryModule } from './alumni-history/api-alumni-history.module';
import { ApiAnnouncementModule } from './announcements/api-announcement.module';
import { ApiAuthModule } from './auth/api-auth.module';
import { ApiConnectionModule } from './connections/api-connection.module';
import { ApiDirectoryModule } from './directory/api-directory.module';
import { ApiNotificationModule } from './notifications/api-notification.module';
import { ApiEventRegistrationModule } from './event-registrations/api-event-registration.module';
import { ApiEventModule } from './events/api-event.module';
import { HealthModule } from './health/health.module';
import { ApiHolidayModule } from './holidays/api-holiday.module';
import { ApiJobApplicationModule } from './job-applications/api-job-application.module';
import { ApiJobPostingApplicationModule } from './job-applications/api-job-posting-application.module';
import { ApiUserJobApplicationModule } from './job-applications/api-user-job-application.module';
import { ApiJobPostingModule } from './job-postings/api-job-posting.module';
import { ApiRegistrationModule } from './registration/api-registration.module';
import { ApiTurnstileModule } from './turnstile/api-turnstile.module';
import { ApiUserModule } from './users/api-user.module';

// The JSON feature modules use these prefixes. Browser pages are served by AppController.
export const routes: Routes = [
  {
    path: 'api',
    children: [
      {
        path: 'users',
        module: ApiUserModule,
        children: [{ path: ':userId/job-applications', module: ApiUserJobApplicationModule }],
      },
      { path: 'announcements', module: ApiAnnouncementModule },
      {
        path: 'job-postings',
        module: ApiJobPostingModule,
        children: [{ path: ':jobPostingId/applications', module: ApiJobPostingApplicationModule }],
      },
      { path: 'job-applications', module: ApiJobApplicationModule },
      {
        path: 'events',
        module: ApiEventModule,
        children: [{ path: ':eventId/registrations', module: ApiEventRegistrationModule }],
      },
      { path: 'register', module: ApiRegistrationModule },
      { path: 'auth', module: ApiAuthModule },
      { path: 'admin', module: ApiAdminModule },
      {
        path: 'account',
        module: ApiAccountModule,
        // /api/account/career-entries and /api/account/education-entries
        children: [{ path: '/', module: ApiAlumniHistoryModule }],
      },
      { path: 'directory', module: ApiDirectoryModule },
      { path: 'connections', module: ApiConnectionModule },
      { path: 'notifications', module: ApiNotificationModule },
      { path: 'health', module: HealthModule },
      { path: 'turnstile', module: ApiTurnstileModule },
      { path: 'holidays', module: ApiHolidayModule },
    ],
  },
];
