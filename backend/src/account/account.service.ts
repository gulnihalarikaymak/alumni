import { Injectable } from '@nestjs/common';
import { AlumniHistoryModel, CareerEntry, EducationEntry } from '../alumni-history/alumni-history.model';
import type { AlumniProfile } from '../registration/registration.model';
import type { User } from '../users/user.model';
import { AccountModel, MyApplication } from './account.model';

// What GET /api/account returns. A section a role does not have is null.
export interface AccountPage {
  user: User;
  alumniProfile: AlumniProfile | null; // ALUMNI only
  career: CareerEntry[] | null; // ALUMNI only: the current job first
  education: EducationEntry[] | null; // ALUMNI only: the latest degree first
  applications: MyApplication[] | null; // ALUMNI and STUDENT only: the roles that may apply (DDD 4.9)
}

// The rules of the /account page (task 7, DDD.md 4.14): which of their own
// records each role sees. It only ever reads the logged-in user's rows.
@Injectable()
export class AccountService {
  constructor(
    private readonly accountModel: AccountModel,
    private readonly historyModel: AlumniHistoryModel,
  ) {}

  async page(user: User): Promise<AccountPage> {
    const canApply = user.role === 'ALUMNI' || user.role === 'STUDENT';
    const [alumniProfile, applications] = await Promise.all([
      user.role === 'ALUMNI' ? this.accountModel.findAlumniProfile(user.id) : null,
      canApply ? this.accountModel.findApplications(user.id) : null,
    ]);
    const [career, education] = alumniProfile
      ? await Promise.all([this.historyModel.careers(alumniProfile.id), this.historyModel.degrees(alumniProfile.id)])
      : [null, null];
    return { user, alumniProfile, career, education, applications };
  }
}
