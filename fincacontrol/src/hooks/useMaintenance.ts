import type Generator from '@/db/models/Generator';

export function needsMaintenance(generator: Generator): boolean {
  const totalHours = generator.totalHorometer / 60;
  return totalHours >= generator.maintenanceThresholdHours;
}

export function useMaintenanceStatus(generator: Generator) {
  const overdue = needsMaintenance(generator);
  const totalHours = Math.floor(generator.totalHorometer / 60);
  const remaining = Math.max(
    0,
    generator.maintenanceThresholdHours - totalHours,
  );
  return { overdue, totalHours, remaining };
}
