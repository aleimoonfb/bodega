import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'users',
      columns: [
        { name: 'supabase_id', type: 'string', isIndexed: true },
        { name: 'role', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'pin_hash', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'workers',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'tools',
      columns: [
        { name: 'sku', type: 'string', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'category', type: 'string' },
        { name: 'is_deleted', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'tool_loans',
      columns: [
        { name: 'tool_id', type: 'string', isIndexed: true },
        { name: 'worker_id', type: 'string', isIndexed: true },
        { name: 'issued_by', type: 'string' },
        { name: 'loan_time', type: 'number' },
        { name: 'return_time', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'generators',
      columns: [
        { name: 'code', type: 'string', isIndexed: true },
        { name: 'brand', type: 'string' },
        { name: 'farm', type: 'string' },
        { name: 'base_horometer', type: 'number' },
        { name: 'total_horometer', type: 'number' },
        { name: 'maintenance_threshold_hours', type: 'number' },
        { name: 'last_maintenance_date', type: 'number', isOptional: true },
        { name: 'is_running', type: 'boolean' },
        { name: 'is_deleted', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'generator_logs',
      columns: [
        { name: 'generator_id', type: 'string', isIndexed: true },
        { name: 'user_id', type: 'string' },
        { name: 'start_time', type: 'number' },
        { name: 'end_time', type: 'number', isOptional: true },
        { name: 'start_photo_url', type: 'string' },
        { name: 'end_photo_url', type: 'string', isOptional: true },
        { name: 'gps_lat', type: 'number', isOptional: true },
        { name: 'gps_lon', type: 'number', isOptional: true },
        { name: 'minutes_added', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'blocks',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'naves',
      columns: [
        { name: 'block_id', type: 'string', isIndexed: true },
        { name: 'name', type: 'string' },
        { name: 'width', type: 'number' },
        { name: 'length', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'sectors',
      columns: [
        { name: 'nave_id', type: 'string', isIndexed: true },
        { name: 'position', type: 'string' },
        { name: 'plastic_type', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'plastic_rolls',
      columns: [
        { name: 'lot', type: 'string' },
        { name: 'manufacture_date', type: 'number' },
        { name: 'plastic_type', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'quantity', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'nave_plastic_history',
      columns: [
        { name: 'nave_id', type: 'string', isIndexed: true },
        { name: 'sector_id', type: 'string', isOptional: true },
        { name: 'roll_id', type: 'string' },
        { name: 'installed_at', type: 'number' },
        { name: 'removed_at', type: 'number', isOptional: true },
        { name: 'installed_by', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
