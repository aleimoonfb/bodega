import { synchronize } from '@nozbe/watermelondb/sync';
import database from './index';
import { supabase } from '@/supabase/client';

const TABLES = [
  'users',
  'workers',
  'tools',
  'tool_loans',
  'generators',
  'generator_logs',
  'blocks',
  'naves',
  'sectors',
  'plastic_rolls',
  'nave_plastic_history',
];

export async function syncDatabase(): Promise<void> {
  await synchronize({
    database,
    pullChanges: async ({ lastPulledAt }) => {
      const ts = lastPulledAt ?? 0;
      const changes: Record<string, { created: any[]; updated: any[]; deleted: string[] }> = {};

      for (const table of TABLES) {
        const columnName = table === 'tool_loans' ? 'tool_loans' : table;
        const { data: created } = await supabase
          .from(table)
          .select('*')
          .gt('created_at', new Date(ts).toISOString())
          .order('created_at');

        const { data: updated } = await supabase
          .from(table)
          .select('*')
          .gt('updated_at', new Date(ts).toISOString())
          .lte('created_at', new Date(ts).toISOString())
          .order('updated_at');

        changes[table] = {
          created: mapToWatermelon(table, created ?? []),
          updated: mapToWatermelon(table, updated ?? []),
          deleted: [],
        };
      }

      return { changes, timestamp: Date.now() };
    },
    pushChanges: async ({ changes }) => {
      for (const [table, tableChanges] of Object.entries(changes) as [string, any][]) {
        const allRecords = [
          ...(tableChanges.created ?? []),
          ...(tableChanges.updated ?? []),
        ].map((r: any) => mapToSupabase(table, r));

        if (allRecords.length > 0) {
          await supabase.from(table).upsert(allRecords, {
            onConflict: 'id',
            ignoreDuplicates: false,
          });
        }
      }
    },
    migrationsEnabledAtVersion: 1,
  });
}

function mapToWatermelon(table: string, records: any[]): any[] {
  return records.map((r) => ({
    ...r,
    created_at: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    updated_at: r.updated_at ? new Date(r.updated_at).getTime() : Date.now(),
    ...(r.loan_time && { loan_time: new Date(r.loan_time).getTime() }),
    ...(r.return_time && { return_time: new Date(r.return_time).getTime() }),
    ...(r.start_time && { start_time: new Date(r.start_time).getTime() }),
    ...(r.end_time && { end_time: new Date(r.end_time).getTime() }),
    ...(r.installed_at && { installed_at: new Date(r.installed_at).getTime() }),
    ...(r.removed_at && { removed_at: new Date(r.removed_at).getTime() }),
    ...(r.last_maintenance_date && {
      last_maintenance_date: new Date(r.last_maintenance_date).getTime(),
    }),
    ...(r.manufacture_date && {
      manufacture_date: new Date(r.manufacture_date).getTime(),
    }),
  }));
}

function mapToSupabase(table: string, record: any): any {
  const r = { ...record };
  const tsFields = [
    'created_at',
    'updated_at',
    'loan_time',
    'return_time',
    'start_time',
    'end_time',
    'installed_at',
    'removed_at',
    'last_maintenance_date',
    'manufacture_date',
  ];
  for (const field of tsFields) {
    if (r[field] && typeof r[field] === 'number') {
      r[field] = new Date(r[field]).toISOString();
    }
  }
  return r;
}
