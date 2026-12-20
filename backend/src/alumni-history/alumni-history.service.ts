import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { FIRST_GRADUATION_YEAR } from '../registration/registration.service';
import type { User } from '../users/user.model';
import {
  AlumniHistoryModel,
  CareerEntry,
  CareerFields,
  EducationEntry,
  EducationFields,
} from './alumni-history.model';

const TEXT_MAX = 120;
const YEARS_AHEAD = 6; // a degree still in progress may name its expected year
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CAREER_FIELDS = ['company', 'position', 'startDate', 'endDate'];
const EDUCATION_FIELDS = ['institution', 'degree', 'graduationYear'];

// The rules of an alumnus's own career and education history (DDD.md 4.18).
// The user is always the one logged in (req.user), so the URL has no user id:
// only an ALUMNI with a profile may write here, and an entry id of another
// alumnus answers 404, the same as an id that does not exist.
@Injectable()
export class AlumniHistoryService {
  constructor(private readonly historyModel: AlumniHistoryModel) {}

  async addCareer(user: User, body: unknown): Promise<CareerEntry> {
    const fields = this.checkCareer(body);
    return this.historyModel.addCareer(await this.profileOf(user), fields);
  }

  async replaceCareer(user: User, id: number, body: unknown): Promise<CareerEntry> {
    const fields = this.checkCareer(body);
    const entry = await this.historyModel.replaceCareer(await this.profileOf(user), id, fields);
    if (!entry) throw new NotFoundException(`Career entry ${id} not found`);
    return entry;
  }

  async removeCareer(user: User, id: number): Promise<void> {
    if (!(await this.historyModel.removeCareer(await this.profileOf(user), id))) {
      throw new NotFoundException(`Career entry ${id} not found`);
    }
  }

  async addDegree(user: User, body: unknown): Promise<EducationEntry> {
    const fields = this.checkEducation(body);
    return this.historyModel.addDegree(await this.profileOf(user), fields);
  }

  async replaceDegree(user: User, id: number, body: unknown): Promise<EducationEntry> {
    const fields = this.checkEducation(body);
    const entry = await this.historyModel.replaceDegree(await this.profileOf(user), id, fields);
    if (!entry) throw new NotFoundException(`Education entry ${id} not found`);
    return entry;
  }

  async removeDegree(user: User, id: number): Promise<void> {
    if (!(await this.historyModel.removeDegree(await this.profileOf(user), id))) {
      throw new NotFoundException(`Education entry ${id} not found`);
    }
  }

  // Only alumni have a profile to hang the history on.
  private async profileOf(user: User): Promise<number> {
    const profileId = user.role === 'ALUMNI' ? await this.historyModel.findProfileId(user.id) : null;
    if (profileId === null) throw new ForbiddenException('Only alumni keep a career and education history');
    return profileId;
  }

  // Both forms send every field (PUT replaces the whole entry), so all are checked each time.
  private checkCareer(body: unknown): CareerFields {
    const b = asObject(body);
    const errors = unknownFields(b, CAREER_FIELDS);
    const company = text(b, 'company', errors);
    const position = text(b, 'position', errors);
    const today = new Date().toISOString().slice(0, 10);
    const startDate = calendarDay(b.startDate);
    if (b.startDate === undefined || b.startDate === null || b.startDate === '') errors.push('startDate is required');
    else if (!startDate) errors.push('startDate must be a date in yyyy-mm-dd format');
    else if (startDate > today) errors.push('startDate must not be in the future');
    let endDate: string | null = null; // empty = the current job
    if (b.endDate !== undefined && b.endDate !== null && b.endDate !== '') {
      endDate = calendarDay(b.endDate);
      if (!endDate) errors.push('endDate must be a date in yyyy-mm-dd format, or empty for the current job');
      else if (endDate > today) errors.push('endDate must not be in the future; leave it empty for the current job');
      else if (startDate && endDate < startDate) errors.push('endDate must not be before startDate');
    }
    if (errors.length) throw new BadRequestException(errors);
    return { company: company!, position: position!, startDate: startDate!, endDate };
  }

  private checkEducation(body: unknown): EducationFields {
    const b = asObject(body);
    const errors = unknownFields(b, EDUCATION_FIELDS);
    const institution = text(b, 'institution', errors);
    const degree = text(b, 'degree', errors);
    const lastYear = new Date().getFullYear() + YEARS_AHEAD;
    const year = b.graduationYear;
    if (year === undefined || year === null || year === '') errors.push('graduationYear is required');
    else if (typeof year !== 'number' || !Number.isInteger(year) || year < FIRST_GRADUATION_YEAR || year > lastYear) {
      errors.push(`graduationYear must be a whole number from ${FIRST_GRADUATION_YEAR} to ${lastYear}`);
    }
    if (errors.length) throw new BadRequestException(errors);
    return { institution: institution!, degree: degree!, graduationYear: year as number };
  }
}

const asObject = (body: unknown) =>
  (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as Record<string, unknown>;

function unknownFields(b: Record<string, unknown>, allowed: string[]): string[] {
  const extra = Object.keys(b).filter((key) => !allowed.includes(key));
  return extra.length ? [`Unknown or read-only field(s): ${extra.join(', ')}`] : [];
}

// required text, trimmed, at most TEXT_MAX characters
function text(b: Record<string, unknown>, name: string, errors: string[]): string | undefined {
  if (b[name] === undefined || b[name] === null) {
    errors.push(`${name} is required`);
    return undefined;
  }
  const value = typeof b[name] === 'string' ? b[name].trim() : '';
  if (!value) errors.push(`${name} must not be empty`);
  else if (value.length > TEXT_MAX) errors.push(`${name} must be at most ${TEXT_MAX} characters`);
  else return value;
  return undefined;
}

// yyyy-mm-dd and a real calendar day (2026-02-30 is not), else null
function calendarDay(value: unknown): string | null {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!DATE_RE.test(v)) return null;
  const d = new Date(v);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : null;
}
