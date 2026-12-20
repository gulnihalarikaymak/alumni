// Swagger documentation shapes. The search rules live in DirectoryService.
import { ApiProperty } from '@nestjs/swagger';

class CurrentJobResponse {
  @ApiProperty({ example: 'Data analyst' })
  position!: string;

  @ApiProperty({ example: 'Example Ltd.' })
  company!: string;
}

class DegreeResponse {
  @ApiProperty({ example: 'İstanbul University' })
  institution!: string;

  @ApiProperty({ example: 'BSc Economics' })
  degree!: string;

  @ApiProperty({ example: 2017 })
  graduationYear!: number;
}

export class DirectoryEntryResponse {
  @ApiProperty({ example: 3, description: 'the alumni profile id' })
  id!: number;

  @ApiProperty({ example: 'Ayşe Yılmaz' })
  fullName!: string;

  @ApiProperty({ example: 2017 })
  graduationYear!: number;

  @ApiProperty({ example: 'İstanbul', nullable: true, type: String })
  city!: string | null;

  @ApiProperty({ type: CurrentJobResponse, nullable: true })
  currentJob!: CurrentJobResponse | null;

  @ApiProperty({ type: [DegreeResponse] })
  education!: DegreeResponse[];
}

class CareerLineResponse extends CurrentJobResponse {
  @ApiProperty({ example: '2021-09-01' })
  startDate!: string;

  @ApiProperty({ example: null, nullable: true, type: String, description: 'null = current job' })
  endDate!: string | null;
}

export class DirectoryPersonResponse extends DirectoryEntryResponse {
  @ApiProperty({ type: [CareerLineResponse], description: 'every job, the current one first' })
  career!: CareerLineResponse[];
}
