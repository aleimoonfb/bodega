import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class GeneratorLog extends Model {
  static table = 'generator_logs';
  static associations = {
    generators: { type: 'belongs_to' as const, key: 'generator_id' },
    users: { type: 'belongs_to' as const, key: 'user_id' },
  };

  @field('generator_id') generatorId!: string;
  @field('user_id') userId!: string;
  @field('start_time') startTime!: number;
  @field('end_time') endTime!: number | null;
  @field('start_photo_url') startPhotoUrl!: string;
  @field('end_photo_url') endPhotoUrl!: string | null;
  @field('gps_lat') gpsLat!: number | null;
  @field('gps_lon') gpsLon!: number | null;
  @field('minutes_added') minutesAdded!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
