import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { PrismaModule } from '../prisma/prisma.module';
import { PwnedPasswordsModule } from '../pwned-passwords/pwned-passwords.module';
import { TurnstileModule } from '../turnstile/turnstile.module';
import { ApiAuthController } from './api-auth.controller';
import { AuthModule } from './auth.module';
import { PasswordResetModel } from './password-reset.model';
import { PasswordResetService } from './password-reset.service';

// JSON routes for login, logout and "forgot my password". Mounted at /api/auth
// in app.routes.ts. MailModule sends the reset e-mails; PwnedPasswordsModule
// refuses a leaked new password; TurnstileGuard stops bots on forgot-password.
@Module({
  imports: [AuthModule, PrismaModule, MailModule, PwnedPasswordsModule, TurnstileModule],
  controllers: [ApiAuthController],
  providers: [PasswordResetService, PasswordResetModel],
})
export class ApiAuthModule {}
