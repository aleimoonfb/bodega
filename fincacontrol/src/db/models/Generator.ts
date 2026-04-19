import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Generator extends Model {
  static table = 'generators';
  static associations = {
    generator_logs: { type: 'has_many' as const, foreignKey: 'generator_id' },
  };

  @field('code') code!: string;
  @field('brand') brand!: string;
  @field('farm') farm!: string;
  @field('base_horometer') baseHorometer!: number;
  @field('total_horometer') totalHorometer!: number;
  @field('maintenance_threshold_hours') maintenanceThresholdHours!: number;
  @field('last_maintenance_date') lastMaintenanceDate!: number | null;
  @field('is_running') isRunning!: boolean;
  @field('is_deleted') isDeleted!: boolean;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
