export type UserRole = 'ADMIN' | 'GUARD' | 'WAREHOUSE';

export type ToolStatus = 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE';

export type PlasticType = 'FLAT' | 'BICOLOR' | 'THERMAL';

export type RollStatus = 'IN_STOCK' | 'INSTALLED' | 'DEPLETED';

export type SectorPosition = 'HIGH' | 'LOW';

export const TOOL_STATUS_LABELS: Record<ToolStatus, string> = {
  AVAILABLE: 'Disponible',
  IN_USE: 'En Uso',
  MAINTENANCE: 'Mantenimiento',
};

export const PLASTIC_TYPE_LABELS: Record<PlasticType, string> = {
  FLAT: 'Plano',
  BICOLOR: 'Bicolor',
  THERMAL: 'Térmico',
};

export const ROLL_STATUS_LABELS: Record<RollStatus, string> = {
  IN_STOCK: 'En Stock',
  INSTALLED: 'Instalado',
  DEPLETED: 'Agotado',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  GUARD: 'Guardia',
  WAREHOUSE: 'Bodeguero',
};
