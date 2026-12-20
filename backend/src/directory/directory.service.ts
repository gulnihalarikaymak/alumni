import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FIRST_GRADUATION_YEAR } from '../registration/registration.service';
import { DirectoryEntry, DirectoryModel, DirectoryPerson, DirectorySearch } from './directory.model';

const MAX_QUERY = 100;
const MAX_LIMIT = 50;

// The rules of the alumni directory (DDD.md 4.17): every logged-in user may
// search it (AuthMiddleware asks for the login), it lists only approved alumni,
// and it never shows an e-mail address: there is no visibility setting yet, so
// contact details stay private. This service checks the search words.
@Injectable()
export class DirectoryService {
  constructor(private readonly directoryModel: DirectoryModel) {}

  search(query: Record<string, unknown>): Promise<DirectoryEntry[]> {
    return this.directoryModel.search(this.validate(query));
  }

  async findOne(id: number): Promise<DirectoryPerson> {
    const person = await this.directoryModel.findOne(id);
    if (!person) throw new NotFoundException(`Alumnus ${id} not found in the directory`);
    return person;
  }

  private validate(query: Record<string, unknown>): DirectorySearch {
    const errors: string[] = [];
    const search: DirectorySearch = {};
    if (query.q !== undefined) {
      if (typeof query.q !== 'string') errors.push('q must be a single text');
      else if (query.q.trim().length > MAX_QUERY) errors.push(`q must be at most ${MAX_QUERY} characters`);
      else if (query.q.trim()) search.q = query.q.trim();
    }
    if (query.year !== undefined && query.year !== '') {
      const lastYear = new Date().getFullYear();
      const year = typeof query.year === 'string' && /^\d{4}$/.test(query.year) ? Number(query.year) : NaN;
      if (!(year >= FIRST_GRADUATION_YEAR && year <= lastYear)) {
        errors.push(`year must be a graduation year from ${FIRST_GRADUATION_YEAR} to ${lastYear}`);
      } else search.year = year;
    }
    if (query.limit !== undefined && query.limit !== '') {
      const limit = typeof query.limit === 'string' && /^\d+$/.test(query.limit) ? Number(query.limit) : NaN;
      if (!(limit >= 1 && limit <= MAX_LIMIT)) errors.push(`limit must be a whole number from 1 to ${MAX_LIMIT}`);
      else search.limit = limit;
    }
    if (errors.length) throw new BadRequestException(errors);
    return search;
  }
}
