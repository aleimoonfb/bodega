import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Block extends Model {
  static table = 'blocks';
  static associations = {
    naves: { type: 'has_many' as const, foreignKey: 'block_id' },
  };

  @field('name') name!: string;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
