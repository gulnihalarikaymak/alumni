import { Module } from '@nestjs/common';
import { MailService } from './mail.service';

// Mailing (an outside service). It has no controller and no URL: a feature
// module imports MailModule and its service calls MailService.send().
@Module({
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
