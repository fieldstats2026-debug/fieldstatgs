# Migración de FieldStats 5.3 (Apps Script) a Next.js

## Etapa 1: copia 1:1, sin base de datos

La versión de fútbol y handball se porta con la misma lógica que tenía en Google Apps Script, incluidas sus fallas de seguridad conocidas (se corrigen en una etapa posterior). No queda en uso real: los datos son de prueba y viven en el navegador.

| Hito | Contenido | Estado |
|---|---|---|
| 1.1 | Estilos, rutas, sesión, capa de datos en memoria, semilla | Hecho |
| 1.2 | Login, activación de jugador, registro y confirmación de padres | Hecho |
| 1.3 | Panel del profesor: alta de alumno, asistencia, partidos, convocatoria, carga de goles | Hecho |
| 1.4 | Jugador (convocatorias, estadísticas), dashboards (fixture, tabla, ranking), padres | Hecho |
| 1.5 | Chequeo de tipos, build, prueba de punta a punta, documentación | Hecho. El despliegue a producción es el merge a `main` |

Las pruebas manuales están en [`pruebas-etapa1.md`](./pruebas-etapa1.md).

## Estructura

| Archivo | Rol | Origen |
|---|---|---|
| `app/globals.css` | Estilos | `estilos.html`, sin cambios |
| `app/layout.tsx` | Fondo, contenedor, overlay de carga | cabecera de `index.html` |
| `app/**/page.tsx` | Una ruta por pantalla (mapa en `lib/pantallas.ts`) | cada `screen-*` de `index.html` y su JS de `funcionees.html` |
| `app/admin/layout.tsx`, `app/jugador/layout.tsx` | Guardia de rol | — |
| `components/ui.tsx` | Interruptor, tarjeta de menú, pestañas, íconos | marcado repetido de `index.html` |
| `components/Dashboard.tsx` | Fixture, tabla de posiciones, ranking | `renderPartidosList`, `renderTablaPosiciones`, `renderRankingJugadores` |
| `lib/types.ts` | Una interfaz por hoja de la planilla | Google Sheets |
| `lib/formato.ts` | Fecha, hora, hash de contraseña, categoría | `Code.gs` |
| `lib/sesion.tsx` | Rol, DNI, deporte activo, overlay de carga, guardia de rol | variables globales de `funcionees.html` |
| `lib/data/almacen.ts` | Base en memoria, persistida en `localStorage` | reemplaza `SpreadsheetApp` |
| `lib/data/semilla.ts` | Datos de prueba ficticios | — |
| `lib/data/acceso.ts` | Login, activación, registro, confirmación | MODULO USUARIOS de `Code.gs` |
| `lib/data/profesor.ts` | Alta, asistencia, partidos, convocatoria, goles | MODULO JUGADORES y MODULO PARTIDOS de `Code.gs` |
| `lib/data/jugador.ts` | Mis convocatorias, respuesta, estadísticas personales | funciones del jugador de `Code.gs` |
| `lib/data/estadisticas.ts` | Fixture, tabla, ranking | NUEVOS MODULOS ESTADISTICOS de `Code.gs` |

Las pantallas solo llaman a `lib/data/*`. En la etapa 2 esos módulos se reemplazan por Supabase sin tocar el resto.

`/dev` muestra el mapa de pantallas, los enlaces de confirmación de padres pendientes, la cantidad de filas por hoja y un botón para restaurar los datos de prueba.

## Diferencias deliberadas con el original

| Tema | Original | Etapa 1 |
|---|---|---|
| Navegación | Una página con pantallas que se muestran u ocultan | Una ruta por pantalla |
| Salir | Volvía al login sin borrar el usuario | Cierra la sesión |
| Acceso directo por URL | No aplicaba | `/admin/*` exige rol profesor, `/jugador/*` rol jugador, `/externo` rol externo |
| Confirmación de padres | Mail por Gmail con `?confirmar=<email>` | Enlace en `/dev`, que abre `/confirmar?email=` |
| Filtro Pendientes/Finalizados | Una variable compartida entre Convocatoria y Cargar Datos | Cada pantalla tiene el suyo |
| Error en Mis Estadísticas | Se quedaba en el panel | Vuelve al panel del jugador |
| Código sin uso | `obtenerDashboardAdmin`, `obtenerEstadisticasJugador` y una definición duplicada de `obtenerJugadoresParaConvocatoria` | No se portaron |

## Comportamientos del original que se mantienen a propósito

Se conservan para que la copia sea fiel. Ninguno afecta a la etapa 2, que usa otro modelo de datos.

- **Seguridad:** acceso fijo `hernan` / `profe123`, token único `JUGADOR2026`, hash SHA-256 con sal fija, sin control de permisos en la capa de datos.
- **Partidos:** el IDP es `PAR-deporte-categoría-fecha`, así que dos partidos de la misma categoría el mismo día se pisan. La tabla de posiciones solo contiene partidos de Goethe.
- **Alta de alumno:** si falla un deporte (por ejemplo, camiseta ocupada) quedan guardados el alumno y los deportes anteriores. La categoría se calcula una sola vez, al dar el alta.
- **Estadísticas:** "partidos jugados" cuenta convocatorias a partidos finalizados, no participación efectiva. Editar un partido finalizado arranca el marcador en 0 y reescribe sus goles.

## Usuarios de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `profesor@demo.com` | `profe123` | profesor |
| `hernan` | `profe123` | profesor (acceso fijo del original) |
| `padre@demo.com` | `padre123` | externo |
| DNI `90000001` a `90000005` | `jugador123` | jugador |
| DNI `90000006` | se activa con token `JUGADOR2026` | jugador sin activar |

## Etapa 2

La capa de datos (`lib/data/*`) se reemplaza por Supabase con el esquema de gimnasia (`docs/Supabase.sql` + `docs/fieldstats_patch_v0_2.sql`), y la sesión por Supabase Auth.
