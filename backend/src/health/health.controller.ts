import { Controller, Get, Logger, Query, Req, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { publicDir } from '../common/public-dir';
import { PrismaService } from '../prisma/prisma.service';

const SERVICE_NAME = 'alumni-backend';
const SERVICE_VERSION = process.env.npm_package_version || '0.1.0';

const DATABASE_TIMEOUT_MS = 2000; // a database that does not answer by then counts as down

export interface HealthPayload {
  status: 'ok' | 'error';
  database: 'up' | 'down';
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
}

export function buildHealthPayload(database: 'up' | 'down'): HealthPayload {
  return {
    status: database === 'up' ? 'ok' : 'error',
    database,
    service: SERVICE_NAME,
    version: SERVICE_VERSION,
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}


// GET /api/health (path set in app.routes.ts)
@ApiTags('health')
// Render (healthCheckPath) and the CI workflow call it: 200 only when the
// database answers, otherwise 503, so a deploy that cannot reach it never goes live.
@Controller()
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Liveness check', description: 'JSON for API clients; a status page when opened in a browser' })
  @ApiQuery({ name: 'format', required: false, enum: ['json'], description: 'Force JSON in the browser' })
  @ApiServiceUnavailableResponse({
    description: 'the database did not answer',
    schema: { example: { status: 'error', database: 'down', service: 'alumni-backend' } },
  })
  @ApiOkResponse({
    schema: {
      example: { status: 'ok', database: 'up', service: 'alumni-backend', version: '0.1.0', environment: 'development', uptimeSeconds: 42, timestamp: '2026-09-30T07:20:02.070Z' },
    },
  })
  async getHealth(
    @Req() req: Request,
    @Res() res: Response,
    @Query('format') format?: string,
  ): Promise<void> {
    // Browsers (Accept: text/html) get the status page, which asks again for JSON;
    // curl, Postman and monitors get JSON. `?format=json` forces JSON in the browser too.
    res.vary('Accept');
    if (format !== 'json' && (req.headers.accept || '').includes('text/html')) {
      res.sendFile('workspace.html', { root: publicDir });
      return;
    }
    const database = (await this.databaseAnswers()) ? 'up' : 'down';
    res.status(database === 'up' ? 200 : 503).json(buildHealthPayload(database));
  }

  // SELECT 1, given at most DATABASE_TIMEOUT_MS; the reason goes to the log only
  private async databaseAnswers(): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`no answer within ${DATABASE_TIMEOUT_MS} ms`)), DATABASE_TIMEOUT_MS);
    });
    try {
      await Promise.race([this.prisma.$queryRaw`SELECT 1`, timeout]);
      return true;
    } catch (error) {
      this.logger.error(`Health check: database unreachable (${(error as Error).message})`);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
