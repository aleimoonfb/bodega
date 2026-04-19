// src/utils/uuid.ts

// Generador nativo matemático (no depende de librerías conflictivas)
export function v4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Exportamos todas las variaciones de nombres que Claude pudo haber usado
export const generateId = v4;
export const uuid = v4;
export default v4;