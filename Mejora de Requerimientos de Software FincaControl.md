¡Hola\! Para ser directo: **tu documento base está excelentemente estructurado**. Tienes una visión muy clara del producto, los límites del alcance están bien definidos (decir lo que el sistema *no hará* es una práctica brillante) y la elección de **WatermelonDB \+ Supabase** es técnicamente perfecta para un entorno agrícola donde el "offline-first" es una necesidad real y no solo un lujo.

Sin embargo, desde la perspectiva de ingeniería de software para llevar esto a producción, **faltan algunos eslabones críticos**:

1. **Módulo de Autenticación y Autorización:** Mencionas roles (Guardia/Bodeguero) y RLS, pero no hay un requerimiento funcional de cómo inician sesión (especialmente estando offline) ni gestión de usuarios.  
2. **Auditoría Estricta (El "Quién"):** En el flujo antifraude de generadores y herramientas, falta registrar en base de datos *qué usuario de la app* (el guardia o bodeguero) ejecutó la acción.  
3. **Geolocalización (Mejora Antifraude):** Ya que tomas fotos en tiempo real para los generadores, capturar las coordenadas GPS junto a la foto cierra casi cualquier posibilidad de trampa.  
4. **Trabajadores (Catálogo):** Permitir el ingreso manual en texto libre del "nombre del trabajador" (worker\_name) en los préstamos de herramientas generará errores de tipeo y dificultará saber qué herramienta tiene quién. Debería haber un catálogo básico de trabajadores.  
5. **Resolución de Conflictos Offline:** ¿Qué pasa si dos dispositivos modifican el mismo activo sin conexión y luego ambos sincronizan? Hay que definir una política (ej. *Last-Write-Wins*).

A continuación, te entrego la **versión definitiva y pulida** del SRS incorporando estos elementos faltantes.

# ---

**Documento de Especificación de Requerimientos de Software (SRS)**

**Proyecto:** FincaControl

## **1\. INTRODUCCIÓN**

### **1.1 Propósito del Documento**

El presente documento define las especificaciones formales, la arquitectura técnica y los requerimientos funcionales y no funcionales para la construcción de FincaControl. Este sistema está diseñado para proveer una solución integral en la digitalización, auditoría y control de operaciones en campo para fincas florícolas.

### **1.2 Alcance del Sistema**

FincaControl gestionará de manera centralizada y auditable el inventario de herramientas, el uso operativo de generadores eléctricos y el ciclo de vida de la infraestructura de plásticos en invernaderos.

* **El sistema hará:** Autenticación offline, trazabilidad offline-first de activos, cálculo inmutable de tiempos de maquinaria con evidencia fotográfica y GPS, renderizado esquemático de infraestructura y segregación de datos por roles.  
* **El sistema no hará:** Cálculos de nómina, contabilidad financiera, ni integración con sistemas ERP de terceros en esta fase inicial.

### **1.3 Glosario de Términos**

* **Bloque / Nave / Sector:** Jerarquía topológica de los invernaderos. Un Bloque contiene múltiples Naves, subdivididas en sectores (Alta/Baja).  
* **Horómetro:** Instrumento digitalizado que registra el tiempo de funcionamiento de un motor.  
* **Offline-First:** Paradigma donde la app interactúa primero con la base de datos local y sincroniza en segundo plano al recuperar conexión.  
* **RLS (Row Level Security):** Políticas de seguridad en base de datos que restringen el acceso a registros según el rol del usuario.

## **2\. ARQUITECTURA Y STACK TECNOLÓGICO**

Diseñada para soportar alta latencia y pérdida de paquetes en entornos agrícolas.

* **Frontend & Mobile:** React Native (Expo). Distribución: Web App (Backoffice/Admin) y APK (Android) para campo (Guardias/Bodegueros).  
* **Capa Offline & Sincronización:** WatermelonDB sobre Expo SQLite.  
  * *Resolución de Conflictos:* Se utilizará una estrategia LWW (Last-Write-Wins) basada en la marca de tiempo de la actualización local.  
* **Backend & Base de Datos (Cloud):** Supabase (PostgreSQL) \+ Supabase Storage para fotos.

## **3\. REQUERIMIENTOS FUNCIONALES**

### **Módulo 0: Autenticación y Usuarios (NUEVO)**

* **RF0.1 \- Login Offline/Online:** Los usuarios operativos iniciarán sesión mediante un PIN de 4 a 6 dígitos en el dispositivo móvil (validado contra una copia local encriptada de la tabla de usuarios). El Backoffice usará email/password.  
* **RF0.2 \- Gestión de Roles:** El administrador podrá crear cuentas asignando roles estandarizados (ADMIN, GUARD, WAREHOUSE).

### **Módulo 1: Gestión de Herramientas**

* **RF1.1 \- CRUD de Herramientas:** Crear, leer, actualizar y dar de baja (Nombre, Código SKU, Estado, Categoría).  
* **RF1.2 \- Flujo de Préstamo:**  
  * *Criterio de Aceptación (CA):* Al registrar salida, el estado cambia a "En Uso". Se debe seleccionar al trabajador desde una lista desplegable (autocompletado, no texto libre). Se captura invisiblemente el ID del bodeguero logueado, y la fecha/hora del sistema.  
* **RF1.3 \- Flujo de Devolución:**  
  * *CA:* Al recibir la herramienta, el sistema cambia el estado a "Disponible", cierra el ciclo y actualiza el historial.

### **Módulo 2: Control de Generadores (Auditoría Antifraude)**

* **RF2.1 \- Gestión de Equipos:** Alta de generadores (finca, marca, código, horómetro base, umbrales de mantenimiento).  
* **RF2.2 \- Registro Operativo (Antifraude):**  
  * *CA:* Para registrar "Encendido" o "Apagado", el flujo exige una fotografía en tiempo real (bloqueando la galería). Además, el sistema capturará las coordenadas GPS en el momento de la foto.  
* **RF2.3 \- Cálculo Automático de Horómetro:**  
  * *CA:* Validado contra el reloj inmutable del celular, el sistema calcula la diferencia entre encendido y apagado (ej. 50 min) y lo suma al horómetro total, asociando el registro al usuario logueado.  
* **RF2.4 \- Alertas de Mantenimiento:** La interfaz mostrará una alerta visual (badge rojo) en los generadores que superen su umbral de fecha u horas de mantenimiento.

### **Módulo 3: Control de Plásticos (Invernaderos)**

* **RF3.1 \- Gestión de Infraestructura:** Estructuración de Bloques, Naves y Sectores (Alta/Baja), dimensiones y tipo de plástico (Plano, Bicolor, Térmico).  
* **RF3.2 \- Renderizado Visual:**  
  * *CA:* Representación visual (grilla) interactiva. El usuario toca el polígono representativo de la nave para seleccionarla.  
* **RF3.3 \- Inventario de Rollos:** Ingreso de nuevos rollos (lote, fecha de fabricación, estado).  
* **RF3.4 \- Flujo de Reemplazo:**  
  * *CA:* Instalar un plástico descuenta del stock e inactiva el anterior. El perfil de la Nave mostrará un array histórico con máximo los últimos 3 cambios (gestionado vía trigger en la BD o lógica de la app).

## **4\. REQUERIMIENTOS NO FUNCIONALES**

* **RNF1 \- Confiabilidad Offline-First:** 100% de operatividad transaccional sin red local en WatermelonDB; encolamiento push/pull automático al detectar internet.  
* **RNF2 \- Seguridad (RLS):** Toda tabla en Supabase tendrá RLS. Las API Keys irán en variables de entorno .env.  
* **RNF3 \- Usabilidad en Exteriores:** Alto contraste, tipografía legibles (\>16pt), áreas táctiles mínimas de 48x48dp por condiciones de luminosidad y uso de guantes en campo.  
* **RNF4 \- Rendimiento y Red:** Rate-limiting en API Gateway y CORS estricto.

## **5\. MODELO DE DATOS Y DIAGRAMA ERD**

| Tabla: users (NUEVO) |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | ID linkeado a Supabase Auth |
| role | ENUM | NOT NULL | 'ADMIN', 'GUARD', 'WAREHOUSE' |
| name | VARCHAR | NOT NULL | Nombre del empleado usando la app |
| pin\_hash | VARCHAR | NOT NULL | Hash local para login offline |

| Tabla: workers (NUEVO \- Catálogo de personal agrícola) |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | Identificador único |
| name | VARCHAR | NOT NULL | Nombre del trabajador |

| Tabla: tools |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | Identificador único |
| sku | VARCHAR | UNIQUE | Código interno |
| name | VARCHAR | NOT NULL | Nombre descriptivo |
| status | ENUM | NOT NULL | 'AVAILABLE', 'IN\_USE', 'MAINTENANCE' |

| Tabla: tool\_loans |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | ID de transacción |
| tool\_id | UUID | FK \-\> tools(id) | Herramienta prestada |
| worker\_id | UUID | FK \-\> workers(id) | **Trabajador que la recibe** |
| issued\_by | UUID | FK \-\> users(id) | **Bodeguero que entrega** |
| loan\_time | TIMESTAMP | NOT NULL | Hora inmutable (Salida) |
| return\_time | TIMESTAMP | NULL | Hora inmutable (Retorno) |

| Tabla: generators |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | Identificador único |
| code | VARCHAR | UNIQUE | Código del generador |
| brand | VARCHAR | NOT NULL | Marca comercial |
| total\_horometer | INT | DEFAULT 0 | Minutos acumulados totales |

| Tabla: generator\_logs |  |  |  |
| :---- | :---- | :---- | :---- |
| **Campo** | **Tipo** | **Restricción** | **Descripción** |
| id | UUID | PK | Identificador del evento |
| generator\_id | UUID | FK \-\> generators(id) | Generador utilizado |
| user\_id | UUID | FK \-\> users(id) | **Guardia que operó el equipo** |
| start\_time | TIMESTAMP | NOT NULL | Hora inmutable encendido |
| end\_time | TIMESTAMP | NULL | Hora inmutable apagado |
| start\_photo | VARCHAR | NOT NULL | URL Supabase (Encendido) |
| end\_photo | VARCHAR | NULL | URL Supabase (Apagado) |
| gps\_lat\_lon | VARCHAR | NULL | **Coordenadas de la transacción** |
| minutes\_added | INT | NULL | Diferencia calculada |

*(Nota: Las tablas blocks, naves, plastic\_rolls y nave\_plastic\_history del documento original permanecen intactas, ya que su modelo de normalización es correcto).*

---

¿Te gustaría que definamos ahora la estructura de las tablas de configuración base para que WatermelonDB realice la sincronización, o prefieres enfocarte primero en definir las reglas de seguridad (RLS) para Supabase?