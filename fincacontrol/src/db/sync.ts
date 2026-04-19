import { synchronize } from '@nozbe/watermelondb/sync';
import database from './index';
import { supabase } from '@/supabase/client';

/**
 * Tables ordered by dependency hierarchy.
 * Parents MUST be pushed before children to avoid FK violations.
 *
 * Level 0 — Standalone catalogs (no FKs)
 * Level 1 — Depends on Level 0
 * Level 2 — Depends on Level 0 + 1
 */
const PUSH_ORDER = [
  // Level 0: standalone
  'users',
  'workers',
  'blocks',
  'plastic_rolls',
  // Level 1: depends on Level 0
  'tools',
  'generators',
  'naves',
  // Level 2: depends on Level 0 + 1
  'tool_loans',       // FK: tool_id → tools, worker_id → workers
  'generator_logs',   // FK: generator_id → generators, user_id → users
  'sectors',          // FK: nave_id → naves
  'nave_plastic_history', // FK: nave_id → naves, roll_id → plastic_rolls
];

// For pulling we can use any order — no FK constraints on insert into local DB
const PULL_TABLES = [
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
  console.log('[sync] Iniciando sincronización…');

  await synchronize({
    database,
    pullChanges: async ({ lastPulledAt }) => {
      const ts = lastPulledAt ?? 0;
      const since = new Date(ts).toISOString();
      const changes: Record<string, { created: any[]; updated: any[]; deleted: string[] }> = {};

      console.log('[sync] pullChanges — lastPulledAt:', ts, '→', since);

      for (const table of PULL_TABLES) {
        // New records since last pull
        const { data: created, error: errCreated } = await supabase
          .from(table)
          .select('*')
          .gt('created_at', since)
          .order('created_at');

        if (errCreated) {
          console.warn(`[sync] pull ${table} (created):`, errCreated.message);
        }

        // Updated records (created before, updated after)
        const { data: updated, error: errUpdated } = await supabase
          .from(table)
          .select('*')
          .gt('updated_at', since)
          .lte('created_at', since)
          .order('updated_at');

        if (errUpdated) {
          console.warn(`[sync] pull ${table} (updated):`, errUpdated.message);
        }

        const createdRecords = mapToWatermelon(created ?? []);
        const updatedRecords = mapToWatermelon(updated ?? []);

        console.log(
          `[sync] pull ${table}: ${createdRecords.length} created, ${updatedRecords.length} updated`,
        );

        changes[table] = {
          created: createdRecords,
          updated: updatedRecords,
          deleted: [],
        };
      }

      return { changes, timestamp: Date.now() };
    },

    pushChanges: async ({ changes }) => {
      // Process tables in PUSH_ORDER to respect FK hierarchy
      for (const table of PUSH_ORDER) {
        const tableChanges = (changes as any)[table];
        if (!tableChanges) continue;

        // Upsert created + updated records
        const allRecords = [
          ...(tableChanges.created ?? []),
          ...(tableChanges.updated ?? []),
        ].map((r: any) => mapToSupabase(r));

        if (allRecords.length > 0) {
          console.log(`[sync] push ${table}: upserting ${allRecords.length} records`);
          const { error } = await supabase.from(table).upsert(allRecords, {
            onConflict: 'id',
            ignoreDuplicates: false,
          });
          if (error) {
            console.warn(`[sync] push ${table} upsert FAILED:`, error.message);
            // If FK violation, log detail but don't throw — let other tables sync
            if (error.message.includes('foreign key')) {
              console.warn(`[sync] ⚠ FK violation on ${table}. Orphan records skipped.`);
            }
          }
        }

        // Handle deletions (reverse order is ideal, but for delete it's less critical)
        const deleted = tableChanges.deleted ?? [];
        if (deleted.length > 0) {
          console.log(`[sync] push ${table}: deleting ${deleted.length} records`);
          const { error } = await supabase
            .from(table)
            .delete()
            .in('id', deleted);
          if (error) {
            console.warn(`[sync] push ${table} delete:`, error.message);
          }
        }
      }
    },
  });

  console.log('[sync] Sincronización completada');
}

/**
 * Hard reset: deletes the local WatermelonDB and forces fresh re-sync.
 * Use ONLY in development to unstick a corrupted local database.
 */
export async function hardResetLocalDB(): Promise<void> {
  console.log('[sync] 🔴 Hard Reset — wiping local database…');
  await database.write(async () => {
    await database.unsafeResetDatabase();
  });
  console.log('[sync] Local DB wiped. Running fresh sync…');
  await syncDatabase();
  console.log('[sync] Hard Reset complete.');
}

// --- Mapping helpers ---

function mapToWatermelon(records: any[]): any[] {
  return records.map((r) => ({
    ...r,
    created_at: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    updated_at: r.updated_at ? new Date(r.updated_at).getTime() : Date.now(),
    ...(r.loan_time      && { loan_time:      new Date(r.loan_time).getTime() }),
    ...(r.return_time    && { return_time:    new Date(r.return_time).getTime() }),
    ...(r.start_time     && { start_time:     new Date(r.start_time).getTime() }),
    ...(r.end_time       && { end_time:       new Date(r.end_time).getTime() }),
    ...(r.installed_at   && { installed_at:   new Date(r.installed_at).getTime() }),
    ...(r.removed_at     && { removed_at:     new Date(r.removed_at).getTime() }),
    ...(r.last_maintenance_date && {
      last_maintenance_date: new Date(r.last_maintenance_date).getTime(),
    }),
    ...(r.manufacture_date && {
      manufacture_date: new Date(r.manufacture_date).getTime(),
    }),
    ...(r.install_date && {
      install_date: new Date(r.install_date).getTime(),
    }),
  }));
}

function mapToSupabase(record: any): any {
  const r = { ...record };

  // Remove WatermelonDB internal fields
  delete r._status;
  delete r._changed;

  const tsFields = [
    'created_at', 'updated_at',
    'loan_time', 'return_time',
    'start_time', 'end_time',
    'installed_at', 'removed_at',
    'last_maintenance_date', 'manufacture_date', 'install_date',
  ];
  for (const field of tsFields) {
    if (r[field] && typeof r[field] === 'number') {
      r[field] = new Date(r[field]).toISOString();
    }
  }
  return r;
}
