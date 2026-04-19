import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';
import type { PlasticType, SectorPosition } from '@/constants/enums';

export default class Sector extends Model {
  static table = 'sectors';
  static associations = {
    naves: { type: 'belongs_to' as const, key: 'nave_id' },
  };

  @field('nave_id') naveId!: string;
  @field('position') position!: SectorPosition;
  @field('plastic_type') plasticType!: PlasticType | null;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
