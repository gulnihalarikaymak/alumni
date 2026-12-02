import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiForbiddenResponse,
  ApiHeader,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { TURNSTILE_HEADER, TurnstileGuard } from '../turnstile/turnstile.guard';
import { ErrorResponse } from '../users/user.dto';
import { User } from '../users/user.model';
import { LoginDto, LoginResponse, MeResponse } from './auth.dto';
import { AuthService } from './auth.service';
import { MenuItem, menuFor } from './navigation';
import { PasswordResetService, RESET_REQUESTED } from './password-reset.service';
import { clearSessionCookie, readSessionToken, setSessionCookie } from './session-cookie';

// JSON API for login and logout. The /login page and the header use it.
// Path: /api/auth, set in app.routes.ts. Only this controller touches the cookie.
@ApiTags('auth')
@Controller()
export class ApiAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  // passthrough: Nest still sends the returned object as JSON; we only add the cookie
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Log in', description: 'Sets the ats_session cookie. Only ACTIVE accounts can log in.' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ type: LoginResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse, description: 'e-mail or password is incorrect' })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'the account is not ACTIVE' })
  async login(@Body() body: unknown, @Res({ passthrough: true }) res: Response): Promise<{ user: User }> {
    const { user, token } = await this.authService.login(body);
    setSessionCookie(res, token);
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Log out', description: 'Ends the session of the cookie and clears it' })
  @ApiNoContentResponse({ description: 'Logged out (also when nobody was logged in)' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.authService.logout(readSessionToken(req));
    clearSessionCookie(res);
  }

  // "Forgot my password" (week 10): e-mails a one-hour link to /reset-password.
  @Post('forgot-password')
  @HttpCode(200)
  @UseGuards(TurnstileGuard) // a bot could otherwise send reset e-mails to anyone
  @ApiHeader({ name: TURNSTILE_HEADER, required: false, description: 'Turnstile token; required when the check is on' })
  @ApiOperation({
    summary: 'Ask for a password reset link',
    description: 'The same answer for every valid e-mail, so it does not tell whether an account exists',
  })
  @ApiBody({ schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', example: 'test.student@example.com' } } } })
  @ApiOkResponse({ description: RESET_REQUESTED })
  @ApiBadRequestResponse({ type: ErrorResponse, description: 'email is missing or not an e-mail address' })
  forgotPassword(@Body() body: unknown): Promise<{ message: string }> {
    return this.passwordResetService.requestReset(body);
  }

  @Post('reset-password')
  @HttpCode(204)
  @ApiOperation({ summary: 'Choose a new password with the token from the e-mail', description: 'Ends every session of the account' })
  @ApiBody({
    schema: { type: 'object', required: ['token', 'password'], properties: { token: { type: 'string' }, password: { type: 'string', minLength: 8, maxLength: 128 } } },
  })
  @ApiNoContentResponse({ description: 'Password changed' })
  @ApiBadRequestResponse({ type: ErrorResponse, description: 'invalid or expired token, or a password outside 8–128 characters' })
  resetPassword(@Body() body: unknown): Promise<void> {
    return this.passwordResetService.resetPassword(body);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Who is logged in',
    description: 'user is null when nobody is logged in; menu is the header menu for that role (task 6)',
  })
  @ApiOkResponse({ type: MeResponse })
  async me(@Req() req: Request): Promise<{ user: User | null; menu: MenuItem[] }> {
    const user = await this.authService.currentUser(readSessionToken(req));
    return { user, menu: menuFor(user) };
  }
}
