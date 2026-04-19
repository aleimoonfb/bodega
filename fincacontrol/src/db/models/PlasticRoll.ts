import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';
import type { PlasticType, RollStatus } from '@/constants/enums';

export default class PlasticRoll extends Model {
  static table = 'plastic_rolls';

  @field('lot') lot!: string;
  @field('manufacture_date') manufactureDate!: number;
  @field('plastic_type') plasticType!: PlasticType;
  @field('status') status!: RollStatus;
  @field('quantity') quantity!: number;
  @field('width_m') widthM!: number | null;
  @field('length_m') lengthM!: number | null;
  @field('install_date') installDate!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
