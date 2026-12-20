// Reads the alumni directory (GET /api/directory): approved alumni with their
// profile ("alumni_profiles"), current job ("career_entries" with no end date)
// and degrees ("education_entries"). Never the e-mail or any other user field.
// No rules and no HTTP here: DirectoryService checks the search first.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface DirectorySearch {
  q?: string; // matches name, city, company, position, institution or degree
  year?: number; // graduation year
}

export interface DirectoryEntry {
  id: number; // the alumni profile id
  fullName: string;
  graduationYear: number;
  city: string | null;
  currentJob: { position: string; company: string } | null;
  education: { institution: string; degree: string; graduationYear: number }[];
}

@Injectable()
export class DirectoryModel {
  constructor(private readonly prisma: PrismaService) {}

  // newest graduates first, then by name
  async search({ q, year }: DirectorySearch): Promise<DirectoryEntry[]> {
    const text = { contains: q, mode: 'insensitive' as const }; // ILIKE '%q%'
    const rows = await this.prisma.alumniProfile.findMany({
      where: {
        user: { status: 'ACTIVE' }, // pending and disabled accounts stay out
        graduationYear: year,
        OR: q
          ? [
              { fullName: text },
              { city: text },
              { careerEntries: { some: { OR: [{ company: text }, { position: text }] } } },
              { educationEntries: { some: { OR: [{ institution: text }, { degree: text }] } } },
            ]
          : undefined,
      },
      orderBy: [{ graduationYear: 'desc' }, { fullName: 'asc' }],
      include: {
        careerEntries: { where: { endDate: null }, orderBy: { startDate: 'desc' }, take: 1 },
        educationEntries: { orderBy: { graduationYear: 'desc' } },
      },
    });
    return rows.map((row) => ({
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
    }));
  }
}
