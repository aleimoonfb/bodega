import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class ToolLoan extends Model {
  static table = 'tool_loans';
  static associations = {
    tools: { type: 'belongs_to' as const, key: 'tool_id' },
    workers: { type: 'belongs_to' as const, key: 'worker_id' },
    users: { type: 'belongs_to' as const, key: 'issued_by' },
  };

  @field('tool_id') toolId!: string;
  @field('worker_id') workerId!: string;
  @field('issued_by') issuedBy!: string;
  @field('loan_time') loanTime!: number;
  @field('return_time') returnTime!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
