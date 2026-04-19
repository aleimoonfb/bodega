import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Nave extends Model {
  static table = 'naves';
  static associations = {
    blocks: { type: 'belongs_to' as const, key: 'block_id' },
    sectors: { type: 'has_many' as const, foreignKey: 'nave_id' },
    nave_plastic_history: { type: 'has_many' as const, foreignKey: 'nave_id' },
  };

  @field('block_id') blockId!: string;
  @field('name') name!: string;
  @field('width') width!: number;
  @field('length') length!: number;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
