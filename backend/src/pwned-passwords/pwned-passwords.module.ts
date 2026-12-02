import { Module } from '@nestjs/common';
import { PwnedPasswordsService } from './pwned-passwords.service';

// The breached-password check (an outside service, week 10). No controller and
// no URL: registration and password reset import it and call timesSeen().
@Module({
  providers: [PwnedPasswordsService],
  exports: [PwnedPasswordsService],
})
export class PwnedPasswordsModule {}
