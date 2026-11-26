# Pruebas de la etapa 1

Recorrido manual de todas las funciones portadas. Se hace en la URL de vista previa de la rama o en producción después del merge. Toma unos 15 minutos.

Los datos viven en el navegador. Para repetir las pruebas desde cero, abrí `/dev` y tocá **Restaurar datos de prueba**. Para probar dos usuarios a la vez, usá una ventana de incógnito para el segundo.

Cada paso indica qué hacer y qué tiene que pasar. Si algo no coincide, anotá el número de paso y lo que viste.

## 0. Preparación

1. Abrí `/dev` y tocá **Restaurar datos de prueba**. Tiene que mostrar 8 filas en USUARIOS y 5 en PARTIDOS.

## 1. Acceso

| # | Acción | Resultado esperado |
|---|---|---|
| 1.1 | Sin iniciar sesión, abrí `/admin` | Vuelve al login |
| 1.2 | Login con `profesor@demo.com` y clave `mal` | Aviso "Usuario o contraseña incorrectos" |
| 1.3 | Login con `90000006` / `jugador123` | Aviso "Usuario o contraseña incorrectos" (la cuenta no está activada) |
| 1.4 | **Activar Cuenta de Jugador** con DNI `90000006`, token `MALO`, contraseña `nueva123` | Aviso "Token inválido." |
| 1.5 | Repetí con token `JUGADOR2026` | Aviso "¡Activada!" y vuelve al login |
| 1.6 | Login con `90000006` / `nueva123` | Entra al Panel del Jugador. Tocá **Salir** |
| 1.7 | **Registrarse como Externo** con `nuevo@demo.com` / `padre123` | Aviso "¡Registro exitoso! Revisa tu email." |
| 1.8 | Login con `nuevo@demo.com` / `padre123` | Aviso "Cuenta no confirmada." |
| 1.9 | En `/dev`, sección Confirmaciones de correo, tocá `nuevo@demo.com` | "¡Correo confirmado con éxito!" |
| 1.10 | Login con `nuevo@demo.com` / `padre123` y tocá **Dashboard General** | Entra a Dashboard Público y aparece "Módulo en desarrollo..." |

## 2. Profesor

Login con `profesor@demo.com` / `profe123`. Deporte activo: Fútbol.

| # | Acción | Resultado esperado |
|---|---|---|
| 2.1 | **Dar de Alta Alumno**: Tomás Ruiz, DNI `90000007`, fecha 04/04/2011, Fútbol con camiseta `10` | Aviso "La camiseta 10 ya está ocupada en DEP1 - Cadetes." |
| 2.2 | Alta de Bruno Sosa, DNI `90000008`, fecha 04/04/2011, Fútbol con camiseta `14` | Aviso "Alumno registrado con éxito." |
| 2.3 | **Toma de Asistencia** | Lista 6 jugadores (Tomás y Bruno no aparecen porque no activaron su cuenta). Destildá uno y **Guardar Lista**: "¡Guardado!" |
| 2.4 | **Partidos y Estadísticas** → **Añadir Partidos**: visitante Colegio Este, fecha 19/12/2026, 10:00, solo Cadetes | Aviso "Partidos agendados correctamente." |
| 2.5 | **Convocar Plantel**, Pendientes, elegí "Goethe vs Colegio Este (19/12/2026) - Cadetes" | Lista 4 jugadores, todos convocados y con punto blanco |
| 2.6 | Marcá titular a Juan Pérez y **Guardar Plantel** | Aviso "Plantel guardado." |
| 2.7 | Tocá **Salir** | Vuelve al login |

## 3. Jugador

Login con `90000001` / `jugador123`.

| # | Acción | Resultado esperado |
|---|---|---|
| 3.1 | **Mis Convocatorias**, pestaña Fútbol | 2 tarjetas, ambas como "⭐ Titular": Colegio Norte (05/12) y Colegio Este (19/12) |
| 3.2 | En Colegio Este activá **¿Asistes?** y tocá **Confirmar** | Aviso "¡Asistencia confirmada!" y el estado pasa a "Confirmado (Asisto)" con punto verde |
| 3.3 | Pestaña Handball | "No tienes convocatorias pendientes para este deporte." |
| 3.4 | Volver y **Salir** | Vuelve al login |

## 4. Resultado y estadísticas

Login con `profesor@demo.com` / `profe123`.

| # | Acción | Resultado esperado |
|---|---|---|
| 4.1 | **Convocar Plantel**, partido Colegio Este | Juan Pérez tiene el punto verde |
| 4.2 | **Partidos y Estadísticas** → **Cargar Datos**, partido Colegio Este | Aparecen los botones Gol Goethe y Gol Rival y el marcador 0 - 0 |
| 4.3 | **Gol Goethe**: goleador Juan Pérez, asistencia Martín González, **Guardar Gol**. Después **Gol Rival** | Marcador Goethe 1 - 1 Rival, con los dos goles en el historial |
| 4.4 | **Finalizar y Guardar** y aceptá la confirmación | Aviso "¡Guardado!" |
| 4.5 | **Estadísticas Generales**, categoría Cadetes, Disputados | Aparece Colegio Este 1 - 1 primero (el más reciente) |
| 4.6 | Pestaña **Tabla** | Goethe: PJ 3, G 1, E 2, P 0, GF 3, GC 2, Pts 5 |
| 4.7 | Pestaña **Jugadores** | Juan Pérez primero con 2 goles |
| 4.8 | **Cargar Datos** → **Editar Finalizados**, partido Colegio Este | Aparece el aviso rojo de edición |
| 4.9 | Sin cargar goles, **Finalizar y Guardar** y aceptá | "¡Guardado!". En Estadísticas → Jugadores, Juan Pérez baja a 1 gol |
| 4.10 | **Convocar Plantel** → Finalizados, partido Colegio Norte (03/10) → **Ver Plantel** | Plantel Utilizado: Juan y Martín con ⭐, Hernán con 🏃 |
| 4.11 | En el panel, cambiá el deporte a Handball y abrí **Convocar Plantel** | El encabezado dice Handball y solo aparece el partido de handball |

## 5. Estadísticas del jugador

Login con `90000001` / `jugador123`.

| # | Acción | Resultado esperado |
|---|---|---|
| 5.1 | **Mis Estadísticas** | Pestañas Fútbol y Handball. Subtítulo "Fútbol (Cadetes)", 3 partidos jugados |
| 5.2 | Pestaña Handball | 0 partidos, Convocatorias 100% y Asistencia a Clases 100% (sin datos, como en el original) |
| 5.3 | Volver → **Dashboard General** | Pestañas Partidos y Tabla, sin pestaña Jugadores |

## Qué reportar

- Número de paso y resultado obtenido.
- Captura de pantalla si es un problema visual.
- Navegador y dispositivo (celular o computadora).
