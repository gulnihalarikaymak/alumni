// Reads the alumni directory (GET /api/directory): approved alumni with their
// profile ("alumni_profiles"), current job ("career_entries" with no end date)
// and degrees ("education_entries"). Never the e-mail or any other user field.
// No rules and no HTTP here: DirectoryService checks the search first.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface DirectorySearch {
  q?: string; // every word must match the name, city, company, position, institution or degree
  year?: number; // graduation year
  limit?: number; // at most this many (the header's suggestions ask for a few)
}

export interface DirectoryEntry {
  id: number; // the alumni profile id
  fullName: string;
  graduationYear: number;
  city: string | null;
  currentJob: { position: string; company: string } | null;
  education: { institution: string; degree: string; graduationYear: number }[];
}

// One alumnus's page (/directory/:id) also lists every job, the current one first.
export interface DirectoryPerson extends DirectoryEntry {
  career: { position: string; company: string; startDate: string; endDate: string | null }[];
}

@Injectable()
export class DirectoryModel {
  constructor(private readonly prisma: PrismaService) {}

  // newest graduates first, then by name
  async search({ q, year, limit }: DirectorySearch): Promise<DirectoryEntry[]> {
    // "mühendis yazılım": each word may match a different field, but every word must match
    const words = q ? q.split(/\s+/).slice(0, 5) : [];
    const anyField = (word: string) => {
      const text = { contains: word, mode: 'insensitive' as const }; // ILIKE '%word%'
      return {
        OR: [
          { fullName: text },
          { city: text },
          { careerEntries: { some: { OR: [{ company: text }, { position: text }] } } },
          { educationEntries: { some: { OR: [{ institution: text }, { degree: text }] } } },
        ],
      };
    };
    const rows = await this.prisma.alumniProfile.findMany({
      where: {
        user: { status: 'ACTIVE' }, // pending and disabled accounts stay out
        graduationYear: year,
        AND: words.map(anyField),
      },
      orderBy: [{ graduationYear: 'desc' }, { fullName: 'asc' }],
      take: limit,
      include: {
        careerEntries: { where: { endDate: null }, orderBy: { startDate: 'desc' }, take: 1 },
        educationEntries: { orderBy: { graduationYear: 'desc' } },
      },
    });
    return rows.map(toEntry);
  }

  // null when there is no such profile or its account is not ACTIVE
  async findOne(id: number): Promise<DirectoryPerson | null> {
    const row = await this.prisma.alumniProfile.findFirst({
      where: { id, user: { status: 'ACTIVE' } },
      include: {
        careerEntries: { orderBy: [{ endDate: { sort: 'desc', nulls: 'first' } }, { startDate: 'desc' }] },
        educationEntries: { orderBy: { graduationYear: 'desc' } },
      },
    });
    if (!row) return null;
    const day = (value: Date) => value.toISOString().slice(0, 10);
    return {
      ...toEntry({ ...row, careerEntries: row.careerEntries.filter((c) => c.endDate === null) }),
      career: row.careerEntries.map((c) => ({
        position: c.position,
        company: c.company,
        startDate: day(c.startDate),
        endDate: c.endDate ? day(c.endDate) : null,
      })),
    };
  }
}

type ProfileRow = {
  id: number;
  fullName: string;
  graduationYear: number;
  city: string | null;
  careerEntries: { position: string; company: string }[]; // the current jobs, the latest start first
  educationEntries: { institution: string; degree: string; graduationYear: number }[];
};

function toEntry(row: ProfileRow): DirectoryEntry {
  return {
    id: row.id,
    fullName: row.fullName,
    graduationYear: row.graduationYear,
    city: row.city,
    currentJob: row.careerEntries[0]
      ? { position: row.careerEntries[0].position, company: row.careerEntries[0].company }
      : null,
    education: row.educationEntries.map((e) => ({
      institution: e.institution,
      degree: e.degree,
      graduationYear: e.graduationYear,
    })),
  };
}
