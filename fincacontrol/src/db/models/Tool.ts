import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';
import type { ToolStatus } from '@/constants/enums';

export default class Tool extends Model {
  static table = 'tools';
  static associations = {
    tool_loans: { type: 'has_many' as const, foreignKey: 'tool_id' },
  };

  @field('sku') sku!: string;
  @field('name') name!: string;
  @field('status') status!: ToolStatus;
  @field('category') category!: string;
  @field('is_deleted') isDeleted!: boolean;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
