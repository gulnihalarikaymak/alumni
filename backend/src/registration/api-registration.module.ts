import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { PrismaModule } from '../prisma/prisma.module';
import { PwnedPasswordsModule } from '../pwned-passwords/pwned-passwords.module';
import { TurnstileModule } from '../turnstile/turnstile.module';
import { ApiRegistrationController } from './api-registration.controller';
import { RegistrationModel } from './registration.model';
import { RegistrationService } from './registration.service';

// Sign-up: rules (service), data (model) and the JSON route.
// Mounted at /api/register in app.routes.ts. MailModule sends the
// "we received your sign-up" e-mail; PwnedPasswordsModule refuses leaked passwords;
// TurnstileModule stops bots before the controller.
@Module({
  imports: [PrismaModule, MailModule, PwnedPasswordsModule, TurnstileModule],
  controllers: [ApiRegistrationController],
  providers: [RegistrationService, RegistrationModel],
})
export class ApiRegistrationModule {}
