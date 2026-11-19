# Ingeniería inversa · Habitica

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan?
- ¿Cómo está organizado el layout (Flexbox, Grid)?

- **Etiquetas y layout:** Dentro de `<body>` la interfaz se arma principalmente con contenedores `<div>`, clases utilitarias (`flex`) y atributos `data-v-...`, sin etiquetas semánticas visibles como `<main>`, `<nav>` o `<article>` en ese nivel. En escritorio se organiza en columnas y bloques adaptables.

![Estructura en Elements de Habitica](./img/02-estructura.jpg)

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | Morado de interfaz / cabecera (~#4f2a93 / #6133b4) |
| Color de fondo | #f9f9f9 |
| Tipografía de títulos | Roboto, sans-serif |
| Tipografía de texto | Roboto, sans-serif |
| Tamaño base del texto | 14px |
| Espaciado típico | Espaciado en tarjetas y botones (line-height: 1.43) |
| Radio de bordes | Bordes redondeados en tarjetas/botones |

![Sistema de diseño Habitica](./img/01-sistema-diseno.jpg)

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
- ¿Qué pasa en la red cuando filtras o buscas?

- **Peticiones, JSON y filtros:** Al cargar o interactuar en la app se realizan peticiones HTTP (`Fetch/XHR`) hacia endpoints de la API de Habitica que devuelven datos en formato JSON (por ejemplo, tareas, hábitos y estado del usuario); al filtrar o buscar, la interfaz actualiza la vista o consulta datos según los criterios elegidos.

![Peticiones de red en Network de Habitica](./img/03-red.jpg)

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
- ¿Qué guarda en cookies y localStorage?

- **URL, cookies y localStorage:** Al navegar por las vistas la URL refleja la sección activa, mientras que el navegador almacena datos de sesión, preferencias o caché en cookies y `localStorage` para mantener el estado entre recargas.

![Estado y almacenamiento en Application de Habitica](./img/04-estado.jpg)

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | Según captura Lighthouse | Pendiente (clon) |
| Accesibilidad | Según captura Lighthouse | Pendiente (clon) |
| Buenas prácticas | Según captura Lighthouse | Pendiente (clon) |

![Resultados de Lighthouse en Habitica](./img/05-lighthouse.jpg)

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | Paleta morada (~#4f2a93 / #6133b4) y fondo claro `#f9f9f9` en la interfaz | `./img/01-sistema-diseno.jpg` |
| 2 | Tipografía `Roboto, sans-serif` con tamaño base de `14px` y `line-height: 1.43` | `./img/01-sistema-diseno.jpg` |
| 3 | Tarjetas de hábitos y botones con bordes redondeados y espaciado claro | `./img/01-sistema-diseno.jpg` |
| 4 | Estructura del `<body>` armada con `<div>`, clases `flex` y atributos `data-v-...` | `./img/02-estructura.jpg` |
| 5 | Baja semántica HTML en el árbol principal frente a etiquetas como `<main>` o `<article>` | `./img/02-estructura.jpg` |
| 6 | Peticiones `Fetch/XHR` hacia la API de Habitica devolviendo datos en JSON | `./img/03-red.jpg` |
| 7 | Filtros y búsquedas en la vista de tareas/hábitos actualizan el listado mostrado | `./img/03-red.jpg` |
| 8 | Persistencia de sesión, preferencias o estado en `localStorage` y cookies | `./img/04-estado.jpg` |
| 9 | Navegación y vistas reflejadas en la ruta/URL de la aplicación | `./img/04-estado.jpg` |
| 10 | Métricas de rendimiento, accesibilidad y buenas prácticas evaluadas en Lighthouse | `./img/05-lighthouse.jpg` |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. Usar etiquetas HTML semánticas (`<header>`, `<main>`, `<section>`, `<article>`) para mejorar estructura y accesibilidad.
2. Guardar y cargar los hábitos y tareas de forma local con `localStorage` sin depender de cuentas ni pagos.
3. Diseñar una interfaz limpia y adaptable a móvil y escritorio con HTML, CSS y JavaScript puro.
