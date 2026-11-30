# Domos Park · Registro de prácticas

App interna de **demostración** para gestionar cupos y lista de espera de yoga y meditación en Domos Park. Hecha con React 19, TanStack Start (router), Tailwind CSS 4 y componentes shadcn/ui. **No tiene backend**: todo se guarda en el navegador.

- Preview: https://id-preview--7d8e37a1-c581-4d56-9e76-7fbf01e28325.lovable.app
- Publicada: https://domos-capacity-compass.lovable.app

## 1. Cómo arrancar

Requisitos: [Bun](https://bun.sh) (el proyecto usa `bun.lock`).

```sh
bun install        # instala dependencias
bun run dev        # servidor de desarrollo (Vite)
bun run build      # compilación de producción
bun run preview    # sirve la compilación local
bun run lint       # ESLint
bun run test       # todas las pruebas (Vitest)
```

Para empezar a usar la app:

1. Abrí la app. El panel se puede consultar sin ingresar.
2. Entrá en **Acceso y perfiles**, escribí la clave **`DOMOS2026`** y elegí un perfil.
3. Ya podés operar según tu perfil (ver más abajo).

### Cambiar la clave del panel

La clave está en la constante `ACCESS_KEY` de `src/lib/domos/engine.ts`:

```ts
export const ACCESS_KEY = "DOMOS2026";
```

Cambiá el valor entre comillas, guardá y volvé a publicar. Es una clave **pública en el código del navegador**; sirve para separar perfiles en una demo, no para proteger datos reales.

## 2. Dónde está cada cosa

| Ruta / carpeta | Qué contiene |
|---|---|
| `src/routes/index.tsx` | Pantalla **Panel de cupos** (`/`) |
| `src/routes/alumnos.tsx` | Pantalla **Alumnos** (`/alumnos`) |
| `src/routes/historial.tsx` | Pantalla **Historial** (`/historial`) |
| `src/routes/control.tsx` | Pantalla **Control y exportación** (`/control`) |
| `src/routes/acceso.tsx` | Pantalla **Acceso y perfiles** (`/acceso`) |
| `src/routes/__root.tsx` | Raíz de la app, tipografía, páginas de error |
| `src/components/domos/pages.tsx` | Contenido de cada pantalla |
| `src/components/domos/layout.tsx` | Menú, barra superior, contexto global |
| `src/components/domos/student-form.tsx` | Formulario de alta, edición y propuesta |
| `src/lib/domos/engine.ts` | **Motor**: reglas de cupo, lista de espera, comandos, eventos, propuestas, cierres, semilla, exportación y migración |
| `src/lib/domos/engine.test.ts` | Pruebas del motor |
| `src/lib/domos/browser-storage.ts` | Adaptador tipado con guardas de navegador para snapshots y perfiles temporales |
| `src/lib/domos/browser-storage.test.ts` | Claves, entorno sin navegador, almacenamiento bloqueado y parseo inválido |
| `src/components/domos/persistence.test.tsx` | Hidratación y conservación del estado/formulario ante errores |
| `src/components/ui/` | Componentes shadcn/ui |
| `src/styles.css` | Paleta y tokens de diseño |
| `roadmap.md` | Estado de tareas |

### Pantallas

- **Panel de cupos**: ocupación por práctica, lista de espera, filtros (práctica, procedencia, búsqueda), vista tarjetas o lista, alta rápida y botón **Nueva semana**.
- **Alumnos**: tabla con proponer cambio, cancelar inscripción y borrar; exporta CSV del filtro vigente.
- **Historial**: eventos y comandos con filtros por registro y fechas, con estado anterior y nuevo.
- **Control y exportación**: conciliación, cierres, propuestas, CSV y copia JSON, restauración.
- **Acceso y perfiles**: ingreso con clave local y elección de perfil.

### Perfiles

| Perfil | Puede |
|---|---|
| Operación | Alta de alumnos, cancelar, borrar, nueva semana y **proponer** cambios de edición |
| Revisor | Aprobar o rechazar propuestas (no las propias), registrar cierres y restaurar copias |
| Auditor | Solo consultar y exportar |

Las reglas se aplican en el motor (`engine.ts`), no solo ocultando botones. Siguen siendo una demo local sin autenticación real entre dispositivos.

## 3. Qué está simulado

Esta app es una demo. **Nada sale del navegador.**

| Funcionalidad | Estado | Cómo se comporta |
|---|---|---|
| Autenticación | Simulada | Clave pública en el código. La sesión se guarda en `sessionStorage` (`domos-perfil`) y se pierde al cerrar la pestaña. |
| Base de datos | Simulada | Todo vive en `localStorage` (`domos-park-practicas-v2`). Cada navegador tiene sus propios datos. |
| Correos | No existe | La app no envía correos ni dispara emails. |
| WhatsApp y mensajería | No existe | No hay avisos a alumnos al pasar de lista de espera a anotado. |
| Pagos | No existe | Los precios de visitantes son informativos. No hay cobro ni pasarela. |
| Datos de personas | Sintéticos | Nombres, domos y horarios son ejemplos. No ingreses datos reales. |

## 4. Datos de ejemplo y cómo reiniciarlos

### Cómo se preparan los datos sintéticos

La función `seed()` en `src/lib/domos/engine.ts` arma todos los datos sintéticos. `load()` la utiliza **solo si la clave no existe**, validándola antes de escribir. También se utiliza al confirmar **Restaurar datos de prueba**; nunca se reemplazan automáticamente datos corruptos, inaccesibles o con esquema inválido.

La semilla contiene:

- **5 prácticas** con días, horarios, cupos y precios según el catálogo:
  - Yoga suave al amanecer — MAR · JUE, 08:00, 60 min, cupo 12, $12.000
  - Hatha yoga — LUN · MIÉ · VIE, 10:00, 75 min, cupo 14, $14.000
  - Meditación al atardecer — VIE · SÁB, 19:30, 45 min, cupo 10, $9.000
  - Respiración y estiramiento en la playa — SÁB, 09:00, 50 min, cupo 16, $10.000
  - Retiro de fin de semana — SÁB A DOM, 2 jornadas, inicio 09:00, cupo 8, $95.000
- **26 alumnos** (15 huéspedes con número de domo, 11 visitantes de día)
- Meditación **completa** (10/10) con 2 personas en lista de espera
- 6 comandos (5 aplicados, 1 rechazado sin evento), 2 propuestas (1 pendiente, 1 rechazada) y 1 cierre con 1 ajuste no aplicado

### Reiniciar los datos de ejemplo

1. Ingresá como **Revisor**, con `DOMOS2026` y actor **Mar · demo**.
2. Abrí **Control y exportación → Restaurar datos de prueba** (visible, pero deshabilitado para otros perfiles).
3. La confirmación advierte que sobrescribe alumnos, historial, propuestas, cierres y ajustes. Usá **Descargar copia JSON** dentro del diálogo y guardá el archivo antes de continuar.
4. **Volver** cancela sin modificar nada; **Confirmar restauración** valida la semilla y la guarda mediante el motor `restoreDemo()` → `restore()`. Solo Revisor puede hacerlo, incluso fuera de los controles de la interfaz.
5. Verificá el aviso de éxito y recargá. Debe volver la revisión 5, con 5 prácticas, 26 alumnos, 15 huéspedes y 11 visitantes; meditación 10/10 y 2 en espera (Emma Suárez y Benjamín Castro). Los otros contadores son yoga 6, hatha 4, respiración 3 y retiro 1.
6. Para recuperar tu estado anterior, usá **Restaurar copia**, elegí el JSON guardado y confirmá **Restaurar completa**.

Una restauración fallida deja el diálogo abierto y muestra el error; el snapshot anterior sigue en React y en almacenamiento. Reiniciar reemplaza todo el historial por el de la semilla, no agrega un evento al historial descartado. La sesión temporal no se reinicia.

## 5. Reglas de negocio

Solo el estado **Anotado** cuenta para el cupo (`occupied()` filtra ese valor exacto). Con **1–2 plazas disponibles** aparece «Últimos lugares»; con **0**, «Completa», y un alta solicitada como Anotado va a Lista de espera. Con 3 o más aparece «Disponible». Cancelar o borrar un Anotado promociona al primero de la lista de espera si hay una vacante, como máximo uno por baja. Los cambios hacia una práctica completa se rechazan sin perder el origen. **Nueva semana** borra solo los Cancelados y conserva el historial.

Operación **propone** los cambios de edición; Revisor los decide. El creador de una propuesta no puede aprobarla. Auditor no modifica datos. Las reglas se validan en el motor antes de guardar.

## 6. Copias y migración

Control y exportación descarga el CSV del filtro vigente y una copia JSON completa. Revisor puede restaurar con validación previa. Se rechaza ante ids repetidos, referencias inválidas, exceso de cupo o falta de conciliación. Restaurar reemplaza el snapshot completo; exportá antes si querés conservar los datos actuales.

## 7. Compartir el proyecto

URL publicada: https://domos-capacity-compass.lovable.app  
Contacto de encargo: partners@kodarvia.com (no contactar al cliente directamente)

Compartir acceso de edición al proyecto se hace desde Lovable → Compartir. La app no envía invitaciones.

La invitación a partners@kodarvia.com queda **pendiente en roadmap**: la integración disponible no ofrece una herramienta para invitar colaboradores al proyecto. El propietario la gestionará aparte desde Compartir. Esta revisión no modifica permisos, no comparte públicamente y **no publica a producción**; la URL publicada no recibe estos cambios hasta una publicación posterior del propietario.

## 8. Persistencia explícita y evidencia para la revisión

**Estado de negocio:** un único snapshot JSON en `window.localStorage`, clave exacta **`domos-park-practicas-v2`**. **Sesión temporal:** exclusivamente `window.sessionStorage`, clave **`domos-perfil`**. La clave `DOMOS2026` es pública y no se guarda como credencial; localStorage **no se usa como autenticación**. Los perfiles no verifican identidad y pueden manipularse desde el navegador: esto es una demo, no seguridad para datos reales.

Todos los accesos de la aplicación pasan por `src/lib/domos/browser-storage.ts`:

- `browserSnapshotStorage: Adapter` centraliza `getItem`/`setItem`; `storage()` verifica explícitamente `typeof window !== "undefined"` y resuelve `window.localStorage` o `window.sessionStorage` dentro de cada operación, no al importar ni durante render/SSR.
- `browserDemoSession.load/save/clear` centraliza lectura, escritura y eliminación del perfil. `JSON.parse` y `validateActor()` comprueban el esquema estricto, perfil permitido y nombre no vacío. Una sesión inválida no se acepta; se muestra un error, sin borrar silenciosamente la copia.
- La hidratación ocurre en `useEffect` de `DomosProvider`. Lectura denegada no equivale a clave ausente: se propaga un error visible. Con datos ilegibles no se fabrica una semilla ni se sobrescribe la copia. La página de acceso sigue disponible para entrar.
- `load()` parsea JSON y llama a `migrate()`/`validateSnapshot()` (esquema v2, compatibilidad v1, ids únicos, referencias, cupos y reproducción de eventos). La semilla y cualquier migración se validan antes de escribir.
- `transact()` comprueba la revisión almacenada, ejecuta el motor sobre una copia y recibe un snapshot validado. Lo serializa y reemplaza completo mediante **un solo `setItem(STORAGE_KEY, JSON.stringify(snapshot))`**. Solo después de que retorna correctamente, el contexto llama a `setSnapshot()`.
- `restore()` sigue el mismo orden: permiso Revisor, parseo/validación, comprobación de revisión, un `setItem`, luego estado React. `restoreDemo()` utiliza ese mismo camino con `seed()`.
- Errores de acceso, lectura, cuota o escritura se propagan y se muestran. No hay fallback a memoria que aparente un guardado exitoso. Si falla el guardado, el estado anterior permanece y `StudentForm` no cierra ni pierde el borrador. Un error al eliminar la sesión mantiene el perfil anterior y muestra el problema.
- El listener de `storage` pide recargar si otra pestaña cambia la clave o limpia el almacenamiento. Los tests usan tanto adaptadores en memoria como Web Storage de jsdom; los accesos directos en pruebas preparan o verifican escenarios deliberadamente, no son caminos de persistencia de la app.

**Atomicidad y límites:** Web Storage reemplaza el valor de una clave mediante `setItem`; una escritura rechazada conserva el valor previo. No se promete una transacción entre varias claves ni bloqueo entre pestañas: la comprobación de revisión detecta cambios previos, pero no es un compare-and-swap contra escrituras simultáneas. La demo no sincroniza dispositivos, no recupera automáticamente una copia corrupta y no garantiza persistencia si borrás datos del sitio o usás navegación privada. Preview y producción tienen distintos orígenes y, por lo tanto, distintos almacenes.

Esta es la evidencia de resolución del aviso automático: acceso navegador explícito y centralizado, clave literal, validación y escritura verificadas con pruebas y recarga. No se deshabilitó ni suprimió ningún análisis. Una nueva ejecución del analizador externo queda fuera de estas pruebas; no se afirma un resultado que no se haya observado.

### Verificar persistencia recargando (sin consola)

1. Con datos de prueba restaurados, ingresá como Operación (**Sol · demo**, `DOMOS2026`).
2. En **Panel de cupos → Anotar alumno**, creá **Alumno Persistencia Demo**, Visitante, yoga, Anotado. Verificá el aviso de éxito.
3. En **Alumnos**, buscá el nombre: hay 27 alumnos en total y yoga tiene 7 Anotados.
4. Recargá la pestaña con el botón del navegador. Volvé a buscar el alumno y comprobá yoga 7: no se volvió a la semilla. El perfil sigue por la sesión de esa pestaña.
5. Opcionalmente, en herramientas del navegador → Application/Storage, inspeccioná (sin borrar) localStorage: `domos-park-practicas-v2` contiene el alumno y su evento; sessionStorage: `domos-perfil` contiene solo perfil/nombre. En un navegador diferente verás un conjunto independiente.
6. Descargá copia JSON y CSV; restaurá la semilla con Revisor y recargá: deben quedar 26 alumnos y yoga 6. Restaurá el JSON exportado y recargá otra vez: regresan el alumno y yoga 7.

## 9. Especificación de dominio

Los nombres siguientes son los tipos y campos reales de `engine.ts`. `Proposal`, `Closure` y `Adjustment` son aliases de los elementos del snapshot; no hay tablas remotas.

| Entidad | Campos clave | Relaciones y significado |
|---|---|---|
| `Practice` | `id`, `nombre`, `horario`, `dias`, `duracion`, `cupo`, `precioVisitante` | Catálogo en `Snapshot.practicas`. Cupo compartido por todos sus alumnos; precio solo informativo para Visitante. |
| `Student` | `id`, `nombre`, `procedencia`, `domo`, `practicaId`, `estado`, `ordenAlta` | `practicaId` referencia Practice; Huésped exige domo entero 1–9, Visitante usa `null`; `ordenAlta` ordena la espera. |
| `Command` | `id`, `tipo`, `entidad`, `actor`, `instante`, `revisionEsperada`, `datos`, `resultado` | Intención y revisión del snapshot. `entidad` identifica alumno, práctica, propuesta o acción global según `tipo`. `resultado`: Aplicado/Rechazado; repetir id y contenido no duplica efectos, reutilizar id con otro contenido falla. |
| `Event` | `id`, `comandoOrigen`, `registro`, `instante`, `actor`, `estadoAnterior`, `estadoNuevo`, `efecto`, `motivo`, `versionAnterior`, `versionNueva` | `comandoOrigen` referencia Command Aplicado; `registro` identifica alumno o marcador global (`semana`/`cierre`). Estados de alumno pueden ser `null`; evento informativo con ambos `null` no altera contadores. |
| `Proposal` | `id`, `registro`, `versionPartida`, `cambios`, `motivo`, `creador`, `decision`, `decisor` | `registro` referencia alumno conocido (incluido historial); `cambios` es un Student completo con el mismo id; `decisor` es `null` mientras está pendiente. |
| `Closure` | `id`, `instante`, `actor`, `revision`, `contadores` | Captura inmutable de la revisión y mapa Practice.id → Anotados al cerrar; no cambia cupos. |
| `Adjustment` | `id`, `practicaId`, `cantidad`, `aplicado`, `motivo` | Referencia Practice; representa una anotación de ajuste, no se suma al contador vivo. |

`Actor` tiene `perfil` y `nombre`. `Snapshot` contiene `schemaVersion: 2`, `revision`, `practicas`, `alumnos`, `comandos`, `eventos`, `propuestas`, `cierres` y `ajustes`. La revisión es global, no por alumno; cualquier mutación puede desactualizar una propuesta. El validador exige ids únicos incluso entre colecciones.

### Estados de inscripción y transiciones

| Estado | Ocupa cupo | Transiciones válidas y consecuencias |
|---|---|---|
| `Anotado` | Sí, 1 | Alta si hay lugar; cancelación → Cancelado; baja → registro eliminado. Una edición aprobada puede cambiar a Espera/Cancelado o cambiar de práctica: libera origen y promociona una persona en espera si hay lugar. Cambio de práctica a destino completo se rechaza. |
| `Lista de espera` | No | Alta Anotado en práctica completa se convierte automáticamente en espera; promoción por baja de un Anotado → Anotado, por `ordenAlta`, una vacante. Edición aprobada → Anotado solo con cupo, o → Cancelado; cancelación directa → Cancelado; baja elimina sin liberar cupo. |
| `Cancelado` | No | Edición aprobada puede reactivar → Anotado con lugar o → Lista de espera. Cancelar otra vez se rechaza. Baja o Nueva semana elimina el registro manteniendo eventos históricos. |

Las ediciones existentes se proponen por Operación/Revisor y requieren decisión de un Revisor distinto del creador. El motor rechaza edición directa de Operación y de Revisor; Auditor solo consulta/exporta. El alta también puede solicitar explícitamente Espera o Cancelado: se respeta ese estado. La eliminación no es un cuarto estado de inscripción.

### Estados de propuesta y transiciones

| `decision` | Transición válida | Consecuencia |
|---|---|---|
| `Pendiente` | Creación → Pendiente; luego → Aprobada/Rechazada por Revisor ajeno | Crear no cambia alumno, cupos ni lista de espera. |
| `Aprobada` | Solo desde Pendiente, con `versionPartida === snapshot.revision` y cambios válidos/cupo suficiente | Aplica edición y promociones correspondientes; registra decisor y eventos. No puede decidirse otra vez. |
| `Rechazada` | Solo desde Pendiente por Revisor ajeno, incluso si está desactualizada | No cambia alumno ni cupos; registra decisor y evento. Para otro cambio, creá una propuesta nueva. |

Una aprobación fallida por versión, cupo o almacenamiento deja la propuesta Pendiente y el estado anterior intacto. Rechazarla y crear una nueva es el camino para actualizar una propuesta desactualizada.

### Retiro indivisible

El retiro es **una sola Practice (`id: retiro`)**: una entidad y un cupo reservan **Sáb a Dom, 2 jornadas como paquete**, para impedir inscribir/cancelar un día sin el otro o mantener cupos inconsistentes por jornada. No se ofrecen reservas, precios, asistencia ni cancelaciones parciales por día. El cupo 8 se cuenta una sola vez por alumno para todo el retiro; inicio 09:00 y $95.000 por paquete.

El esquema existente conserva `dias: "SÁB A DOM · 2 JORNADAS"` y `duracion: 360` como dato numérico heredado; no implica una jornada suelta ni la duración total del fin de semana. La interfaz muestra **«2 jornadas · Sáb a Dom»**, no esos minutos. No se modificó el catálogo ni el esquema por esta revisión. Las demás prácticas también son entidades recurrentes sin instancias fechadas por día: no se gestionan reservas independientes por cada fecha.

## 10. Conciliación manual y recorrido completo

### Qué se compara y qué impide cerrar

1. **Contador actual:** número de Student con `estado === "Anotado"` por `practicaId`; no es un número editable ni se calcula con ajustes.
2. **Eventos fuente:** `reconcile()` reproduce el último estado de cada alumno recorriendo Event (nuevo reemplaza, baja elimina) y vuelve a contar Anotados.
3. **Diferencia:** actual menos fuente. Revisá el historial, motivos y anterior/nuevo del registro para investigar. Cambiar un contador no corrige la cadena de eventos.
4. **Ajustes manuales:** `Adjustment.cantidad` y `motivo` documentan la intención; la semilla incluye meditación −1 con `aplicado: false`. Pendiente/no aplicado **no altera** contadores y no se valida automáticamente por registrar un cierre. La demo no ofrece un comando ni pantalla para aprobar/aplicar ajustes: cualquier corrección efectiva debe pasar por las operaciones de inscripción/propuestas y eventos validados del motor. Incluso un marcador `aplicado: true` no se suma a `occupied()`.
5. **Cierre:** solo Revisor, motivo no vacío y revisión vigente. Se bloquea con diferencias de conciliación; además la validación de snapshot impide persistir ids/referencias inválidos, exceso de cupo o cadenas de eventos inconsistentes. Fallos de almacenamiento tampoco registran el cierre. **Propuestas y ajustes pendientes no bloquean un cierre conciliado**, según las reglas existentes; quedan pendientes sin aplicarse. No se cambió esa regla.

Los errores normales de comandos se propagan sin persistir un rechazo nuevo; la semilla contiene un comando Rechazado de ejemplo sin evento/efecto. No se debe confundir esa fila sintética con una bitácora persistente de todos los intentos fallidos.

### Demostración paso a paso

1. **Base:** entrá con `DOMOS2026`, Revisor, **Mar · demo**; restaurá datos de prueba y guardá antes el JSON si lo necesitás. Recargá y verificá los contadores de la sección 4.
2. **Alta y persistencia:** cambiá a Operación, **Sol · demo**, misma clave. Anotá **Alumno Persistencia Demo** como Visitante en yoga; verificá 7/12 y recargá para confirmar que continúa.
3. **Espera:** anotá **Alumno Espera Demo** como Visitante, Anotado, en meditación completa. Queda en Lista de espera, detrás de Emma y Benjamín; meditación sigue 10/10.
4. **Cancelación/promoción:** desde Alumnos cancelá a **Lucía Fernández** y confirmá. Lucía queda Cancelado, **Emma Suárez** pasa a Anotado; Benjamín y el alumno nuevo permanecen en espera; meditación continúa 10/10. Historial muestra cancelación y promoción del mismo comando.
5. **Propuesta:** desde Alumnos proponé cambiar **Alumno Persistencia Demo** a **Alumno Persistencia Revisado**, con motivo sintético. El nombre vigente y yoga 7 no cambian todavía. No hagas otra mutación entre propuesta y aprobación (la revisión es global).
6. **Decisión:** cambiá a Revisor, **Mar · demo**. En Control y exportación buscá la propuesta nueva y aprobala; verificá Aprobada y el nombre nuevo en Alumnos. Para demostrar rechazo, creá otra propuesta como Operación y rechazala como Revisor: el nombre vigente no cambia. Un creador no puede decidir su propia propuesta.
7. **Conciliación:** revisá cinco filas con diferencia 0. El ajuste −1 de meditación sigue no aplicado y el cupo sigue 10. Registrá y confirmá un cierre; revisá nueva revisión, actor y fecha en Cierres registrados/Historial.
8. **Exportación:** filtrá alumnos por yoga y descargá CSV (solo filtro vigente); descargá JSON (snapshot completo, independientemente del filtro). Auditor, **Luz · demo**, puede consultar/exportar, pero no modificar ni restaurar.
9. **Restauración:** como Revisor, abrí Restaurar datos de prueba, descargá copia desde la confirmación, probá Volver (no cambia nada), volvé a abrir y confirmá. Recargá: 26 alumnos, yoga 6, meditación 10/10 y espera original de dos. Luego restaurá el JSON anterior, confirmá y recargá: reaparecen modificaciones y cierre.
10. **Error de guardado:** en un entorno de prueba restringí el almacenamiento del sitio (o usá las pruebas automatizadas de cuota). Intentá guardar un alta o restaurar: debe mostrarse error, conservarse el borrador/diálogo y no cambiar la copia previa. No pruebes esto con datos reales.

## 11. Pruebas ejecutadas y límites de verificación

Comando exacto configurado en Vercel y repetible desde la raíz del repositorio:

```sh
bunx vitest run --config vitest.config.ts --environment jsdom src/lib/domos/engine.test.ts src/lib/domos/browser-storage.test.ts src/components/domos/persistence.test.tsx src/test/app-routing.test.tsx --maxWorkers=2
```

La suite fija jsdom con origen `http://localhost/`; el setup usa almacenamiento en memoria como respaldo si Node 26 no provee Web Storage. Vercel ejecuta este comando antes de compilar.

Última salida observada en Vercel (30/11/2026): **4 archivos pasaron; 45 pruebas pasaron (45)**. Desglose: motor 35, adaptador 5, persistencia React/formulario 4, navegación 1. Duración Vitest: **2.57 s**; compilación de Vercel: **7 s**. La suite confirmó el reloj fijo y los casos de persistencia.

La prueba de reloj usa `vi.useFakeTimers()`/`vi.setSystemTime()` con **2026-11-30T12:34:56.000Z** para cancelación, comando y sus dos eventos. Avanza exactamente 60 segundos y comprueba comando/evento/cierre en **2026-11-30T12:35:56.000Z**. Repite el flujo después de cambiar el reloj simulado a 2040 y volver al instante fijo, obteniendo los mismos alumnos, contadores e instantes. Los ids UUID siguen siendo aleatorios y no se comparan como resultado de negocio. El reloj real se restablece en `finally`.

Las pruebas cubren revisión de otra pestaña, permiso exclusivo de Revisor para reiniciar, semilla validada, recarga del snapshot, JSON/esquema/sesión inválidos, entorno sin `window`, acceso bloqueado, errores de escritura, conservación del estado React/borrador y error al cerrar sesión. Los pasos manuales anteriores permiten repetir la verificación en el navegador sin borrar storage por consola.
