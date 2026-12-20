// Swagger documentation shapes. Validation itself lives in AlumniHistoryService.
import { ApiProperty } from '@nestjs/swagger';

export class CareerEntryBody {
  @ApiProperty({ example: 'Example Ltd.', maxLength: 120 })
  company!: string;

  @ApiProperty({ example: 'Data analyst', maxLength: 120 })
  position!: string;

  @ApiProperty({ example: '2021-09-01', description: 'yyyy-mm-dd, not in the future' })
  startDate!: string;

  @ApiProperty({ example: null, nullable: true, type: String, description: 'yyyy-mm-dd; empty or null = current job' })
  endDate!: string | null;
}

export class CareerEntryResponse extends CareerEntryBody {
  @ApiProperty({ example: 7 })
  id!: number;
}

export class EducationEntryBody {
  @ApiProperty({ example: 'İstanbul University', maxLength: 120 })
  institution!: string;

  @ApiProperty({ example: 'BSc Economics', maxLength: 120 })
  degree!: string;

  @ApiProperty({ example: 2017, description: 'from 1950 to six years ahead (a degree in progress)' })
  graduationYear!: number;
}

export class EducationEntryResponse extends EducationEntryBody {
  @ApiProperty({ example: 4 })
  id!: number;
}
