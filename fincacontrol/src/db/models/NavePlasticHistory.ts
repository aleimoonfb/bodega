import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class NavePlasticHistory extends Model {
  static table = 'nave_plastic_history';
  static associations = {
    naves: { type: 'belongs_to' as const, key: 'nave_id' },
    plastic_rolls: { type: 'belongs_to' as const, key: 'roll_id' },
  };

  @field('nave_id') naveId!: string;
  @field('sector_id') sectorId!: string | null;
  @field('roll_id') rollId!: string;
  @field('installed_at') installedAt!: number;
  @field('removed_at') removedAt!: number | null;
  @field('installed_by') installedBy!: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
