# PRD · PulseHábito

> Documento de requisitos del producto (Product Requirements Document).
> Completa el modelo de datos inicial y pide la aprobación del PRD en un Issue.

| Campo | Valor |
| --- | --- |
| Alumno | Luis Ruiz |
| Proyecto n.º | Sprint 1 |
| Sitio de referencia | Referencia de seguimiento de hábitos (recreación de experiencia, sin marca original) |
| Compañero revisor | — |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema
Muchas personas quieren mantener hábitos diarios positivos o reducir hábitos que las distraen, pero las herramientas complejas o con pantallas de registro y cobros dificultan empezar rápido. **PulseHábito** ofrece un seguimiento directo, limpio y adaptable tanto a celular (`375 px`) como a computadora (`1280 px`).

## 2. Usuarios
- **Usuario principal:** Estudiante o persona que quiere registrar hábitos diarios desde su teléfono o computadora en pocos segundos[cite: 10].
- **Usuario secundario:** Persona que revisa su progreso diario y puntos acumulados para mantener constancia.

## 3. Objetivo y métrica de éxito
Permitir crear, filtrar, buscar y registrar hábitos en menos de 10 segundos, guardando el estado automáticamente en el navegador (`localStorage`).

## 4. Modelo de datos inicial
El estado se guarda en `localStorage` bajo la clave `pulsehabito_datos_v1`:

- **Estado general:**
  - `points` (`number`): puntos acumulados (`+10` al registrar hábito de tipo `"positivo"`, `-5` al registrar `"evitar"`).
  - `habits` (`array`): lista de objetos de hábito.
- **Objeto `habit`:**
  - `id` (`number`): identificador único del hábito.
  - `title` (`string`): nombre o descripción corta del hábito.
  - `type` (`"positivo" | "evitar"`): define si suma o resta puntos.
  - `count` (`number`): cantidad de veces que se ha registrado el hábito.

  ---

## 5. Modelo Entidad-Relación (Sprint 2 · H10.1)

El modelo contempla **6 tablas** (superando el mínimo de 5) y **1 relación muchos a muchos (`N:M`)** entre `habitos` y `etiquetas` mediante la tabla intermedia `habito_etiquetas`.

### Diagrama Entidad-Relación

```text
+--------------------+          1          N +--------------------+
|      usuarios      |------------------------|      habitos       |
+--------------------+                        +--------------------+
| PK id              |                        | PK id              |
|    apodo           |                        | FK usuario_id      |
|    avatar_pieza    |                        |    titulo          |
|    bando_preferido |                        |    completado_hoy  |
|    racha_dias      |                        |    ultima_fecha    |
|    tiempo_segundos |                        |    creado_en       |
+--------------------+                        +--------------------+
          |                                             |
          | 1                                           | N
          |                                             v
          |                                  +--------------------+
          |                                  |  habito_etiquetas  | (N:M)
          |                                  +--------------------+
          |                                  | PK,FK habito_id    |
          |                                  | PK,FK etiqueta_id  |
          |                                  +--------------------+
          |                                             ^
          |                                             | N
          |                                  +--------------------+
          |                                  |      etiquetas     |
          |                                  +--------------------+
          |                                  | PK id              |
          |                                  |    nombre (UNIQUE) |
          |                                  |    color_hex       |
          |                                  +--------------------+
          |
          | N
          v
+--------------------+          1          N +--------------------+
|  partidas_ajedrez  |------------------------| movimientos_ajedrez|
+--------------------+                        +--------------------+
| PK id              |                        | PK id              |
| FK usuario_id      |                        | FK partida_id      |
|    tablero_json    |                        |    turno_numero    |
|    jugadas_total   |                        |    bando           |
|    en_curso        |                        |    origen          |
|    actualizado_en  |                        |    destino         |
+--------------------+                        |    captura         |
                                              +--------------------+

