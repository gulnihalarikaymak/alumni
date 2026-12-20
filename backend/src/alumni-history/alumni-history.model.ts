// Reads and writes the logged-in alumnus's own career and education history
// ("career_entries", "education_entries", DDD.md 4.4 and 4.5). Every query names
// the alumni profile, so a row of another alumnus is never found or changed.
// No rules and no HTTP here: AlumniHistoryService checks everything first.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CareerEntry {
  id: number;
  company: string;
  position: string;
  startDate: string; // yyyy-mm-dd
  endDate: string | null; // null = current job
}

export interface EducationEntry {
  id: number;
  institution: string;
  degree: string;
  graduationYear: number;
}

export type CareerFields = Omit<CareerEntry, 'id'>;
export type EducationFields = Omit<EducationEntry, 'id'>;

const day = (value: Date) => value.toISOString().slice(0, 10); // a date column, kept as yyyy-mm-dd

const toCareer = (row: { id: number; company: string; position: string; startDate: Date; endDate: Date | null }): CareerEntry => ({
  id: row.id,
  company: row.company,
  position: row.position,
  startDate: day(row.startDate),
  endDate: row.endDate ? day(row.endDate) : null,
});

const toEducation = (row: EducationEntry & { alumniProfileId?: number }): EducationEntry => ({
  id: row.id,
  institution: row.institution,
  degree: row.degree,
  graduationYear: row.graduationYear,
});

const careerData = (f: CareerFields) => ({
  company: f.company,
  position: f.position,
  startDate: new Date(f.startDate),
  endDate: f.endDate ? new Date(f.endDate) : null,
});

@Injectable()
export class AlumniHistoryModel {
  constructor(private readonly prisma: PrismaService) {}

  async findProfileId(userId: number): Promise<number | null> {
    const row = await this.prisma.alumniProfile.findUnique({ where: { userId }, select: { id: true } });
    return row?.id ?? null;
  }

  // current job first, then the latest start
  async careers(profileId: number): Promise<CareerEntry[]> {
    const rows = await this.prisma.careerEntry.findMany({
      where: { alumniProfileId: profileId },
      orderBy: [{ endDate: { sort: 'desc', nulls: 'first' } }, { startDate: 'desc' }],
    });
    return rows.map(toCareer);
  }

  // the latest degree first
  async degrees(profileId: number): Promise<EducationEntry[]> {
    const rows = await this.prisma.educationEntry.findMany({
      where: { alumniProfileId: profileId },
      orderBy: [{ graduationYear: 'desc' }, { id: 'desc' }],
    });
    return rows.map(toEducation);
  }

  async addCareer(profileId: number, f: CareerFields): Promise<CareerEntry> {
    return toCareer(await this.prisma.careerEntry.create({ data: { alumniProfileId: profileId, ...careerData(f) } }));
  }

  // false when the entry does not exist or belongs to another profile
  async replaceCareer(profileId: number, id: number, f: CareerFields): Promise<CareerEntry | false> {
    const { count } = await this.prisma.careerEntry.updateMany({ where: { id, alumniProfileId: profileId }, data: careerData(f) });
    if (!count) return false;
    return toCareer(await this.prisma.careerEntry.findUniqueOrThrow({ where: { id } }));
  }

  async removeCareer(profileId: number, id: number): Promise<boolean> {
    const { count } = await this.prisma.careerEntry.deleteMany({ where: { id, alumniProfileId: profileId } });
    return count > 0;
  }

  async addDegree(profileId: number, f: EducationFields): Promise<EducationEntry> {
    return toEducation(await this.prisma.educationEntry.create({ data: { alumniProfileId: profileId, ...f } }));
  }

  async replaceDegree(profileId: number, id: number, f: EducationFields): Promise<EducationEntry | false> {
    const { count } = await this.prisma.educationEntry.updateMany({ where: { id, alumniProfileId: profileId }, data: f });
    if (!count) return false;
    return toEducation(await this.prisma.educationEntry.findUniqueOrThrow({ where: { id } }));
  }

  async removeDegree(profileId: number, id: number): Promise<boolean> {
    const { count } = await this.prisma.educationEntry.deleteMany({ where: { id, alumniProfileId: profileId } });
    return count > 0;
  }
}
