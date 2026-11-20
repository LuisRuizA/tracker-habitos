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