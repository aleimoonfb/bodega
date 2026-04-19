import { schemaMigrations, addColumns } from '@nozbe/watermelondb/Schema/migrations';

export const migrations = schemaMigrations({
  migrations: [
    {
      toVersion: 2,
      steps: [
        addColumns({
          table: 'plastic_rolls',
          columns: [
            { name: 'width_m', type: 'number', isOptional: true },
            { name: 'length_m', type: 'number', isOptional: true },
            { name: 'install_date', type: 'number', isOptional: true },
          ],
        }),
      ],
    },
  ],
});
