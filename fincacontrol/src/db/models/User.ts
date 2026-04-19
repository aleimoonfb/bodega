import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';
import type { UserRole } from '@/constants/enums';

export default class User extends Model {
  static table = 'users';

  @field('supabase_id') supabaseId!: string;
  @field('role') role!: UserRole;
  @field('name') name!: string;
  @field('pin_hash') pinHash!: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
