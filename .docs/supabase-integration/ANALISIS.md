# Análisis de integración

Revisión: 2026-11-16. Fuente: [PDF original](../ER-CRUD/ilovepdf_merged.pdf), 16 páginas, 998362 bytes. No se modificó el PDF.

## Estado remoto actualizado

Proyecto **jardines-del-cerro**, referencia **avrozhqahmaaaqgsdwva**, región **sa-east-1**, organización **boezulhsirdfknhvshwp**. [Panel del proyecto](https://supabase.com/dashboard/project/avrozhqahmaaaqgsdwva).

La CLI autenticada en Windows funciona fuera del aislamiento. Se creó el proyecto con configuración de tamaño predeterminada, sin seleccionar servicios de pago; la CLI utilizada no muestra la facturación y queda pendiente corroborar el plan en el panel. La contraseña de base fue generada mediante la opción oficial de CLI, sin imprimirla ni guardarla en Git. Si se necesita una conexión directa posterior, establecerla localmente desde el panel.

Enlace completado y migración **20261116000100** aplicada; historial local y remoto coinciden. URL y clave publicable configuradas en .env.local ignorado por Git. **22 comprobaciones remotas satisfactorias**, con tres sesiones reales de Auth (recepción, administración y cuenta sin rol): [evidencia](VERIFICACION_REMOTA.txt), [script](../../scripts/verify-remote.mjs). La clave privada se usó solo en memoria para preparar y limpiar fixtures; las operaciones evaluadas se hicieron con clave pública y sesiones normales. Se limpiaron exclusivamente los usuarios, solicitudes y servicios ficticios de esta ejecución.

La primera identidad permanente se creó para el correo confirmado por el usuario y su rol administrador se verificó por reconsulta. No se enviaron invitaciones. Falta establecer contraseña localmente y comprobar esa sesión. Revisión visual pendiente: host de navegador no disponible. No se publicó el sitio ni se configuraron Variables de GitHub.

## Fuente y alcance

[Texto extraído por página](FUENTE.md). Las páginas 1 y 3 contienen imágenes con el modelo; su contenido no aparece completo en la extracción textual y se revisó visualmente:

- [Página 1: ER](imagenes/pagina-001.png): Servicio 1 → 0..N Solicitud; Rol 1 → 0..N Cuenta. Cada solicitud tiene exactamente un servicio y cada cuenta exactamente un rol. No existe relación cuenta → solicitud en esta versión.
- [Página 3: roles y flujo](imagenes/pagina-003.png): visitante crea, recepción consulta y actualiza, administración además cambia activo. Cancelar actualiza estado.
- Páginas 2 y 4-11: presentación del formulario existente y reinicio de opciones dependientes. No son evidencia de persistencia previa.
- Página 12: cancelar, desactivar y borrar físicamente son acciones distintas.
- Páginas 13-16: lectura privada, autenticación del personal y asignación confiable de roles. Las cuentas de visitantes y el aislamiento por propietario son escenarios futuros, no un requisito actual de cuentas públicas.
- Página 15 y nota de página 3: conservación pendiente. Los 12 meses de la infografía son ilustrativos. No se programó eliminación ni anonimización automática.

## Decisiones de implementación

El PDF es conceptual: no fija tipos SQL, nulabilidad ni longitudes. Las siguientes son decisiones técnicas explícitas, no una transcripción literal. No se adopta automáticamente la propuesta más amplia de Presentacion-entidad-principal.md: no se añaden comentario ni número de atención porque el PDF no los requiere.

| Tabla | Atributos PostgreSQL y restricciones |
| --- | --- |
| servicio | servicio_id UUID PK generado; clave TEXT UNIQUE obligatoria, 2-40 caracteres con formato; nombre TEXT obligatorio 2-160; activo BOOLEAN obligatorio DEFAULT true; personas_opciones y horario_opciones TEXT[] obligatorias, no vacías, sin elementos nulos o vacíos. Las opciones trasladan las listas existentes del formulario. |
| solicitud_servicio | solicitud_id UUID PK generado; servicio_id UUID FK obligatorio; nombre TEXT obligatorio 2-160; telefono TEXT obligatorio 7-32 con caracteres permitidos; correo TEXT obligatorio hasta 254 y formato; personas y horario TEXT obligatorios validados contra el servicio; fecha DATE obligatoria; estado TEXT obligatorio DEFAULT pendiente, valores pendiente/confirmada/cancelada; activo BOOLEAN obligatorio DEFAULT true; creado_en y modificado_en TIMESTAMPTZ obligatorios DEFAULT now(). |
| rol | rol_id UUID PK generado; nombre TEXT UNIQUE obligatorio, recepcion o administrador. Catálogo fijo del sistema. |
| cuenta | cuenta_id UUID PK/FK auth.users.id; rol_id UUID FK obligatorio. Identidad y contraseñas gestionadas por Supabase Auth, nunca por una tabla pública de contraseñas. |

FK solicitud → servicio y cuenta → rol usan ON DELETE RESTRICT. Cuenta → auth.users usa ON DELETE CASCADE: elimina solo la asignación de acceso si se elimina una identidad mediante administración de Auth. No elimina solicitudes. Índices en FKs y fecha de creación. Sin tabla intermedia.

La migración incluye el catálogo de cuatro servicios ya existente, sin datos personales, con ON CONFLICT(clave) DO NOTHING. No hay semilla remota separada ni se depende de que db push ejecute seed.sql.

El servidor verifica servicio activo y fecha no pasada (America/La_Paz) al crear, y al cambiar esos campos. Una edición del catálogo no invalida la posibilidad de cancelar o desactivar solicitudes históricas con opciones antiguas. La solicitud no confirma disponibilidad ni reserva inventario.

## Correspondencia y operaciones

| Fuente | Entidad / operación | Acceso | Flujo / archivo | Verificación |
| --- | --- | --- | --- | --- |
| pp. 1,3,13 | Solicitud: crear | Público, sin cuenta | BookingWidget.jsx → lib/requests.js → RPC crear_solicitud | PostgreSQL temporal: alta válida y rechazos; flujo remoto pendiente |
| pp. 3,13-16 | Solicitud: leer/listar | Recepción y administrador | /personal → StaffPage.jsx → listRequests | Denegación anon y cuenta sin rol, lectura recepción verificadas localmente |
| pp. 3,12,15 | Solicitud: actualizar datos/estado/cancelar | Recepción y administrador | Editor /personal → saveRequest; filtro por modificado_en | Actualización y reconsulta local de estado; concurrencia remota pendiente |
| pp. 3,12 | Solicitud: desactivar/reactivar | Administrador | Casilla Activa en /personal; trigger SQL | Recepción denegada y administrador permitido en PostgreSQL temporal |
| p. 12 | Solicitud: borrar físicamente | No habilitado | Sin DELETE en UI ni permisos | DELETE denegado a recepción y administrador |
| pp. 1,3 | Servicio: leer activos | Público | Formulario carga catálogo remoto | Lectura y exclusión de inactivos verificadas localmente |
| pp. 1,3 | Servicio: crear/actualizar/desactivar | Administrador; decisión técnica para mantener catálogo | Catálogo en /personal | Inserción, actualización, lectura y desactivación SQL verificadas localmente |
| pp. 1,3,15 | Rol: crear/leer | Semilla fija del sistema; lectura autenticada | Migración, no editor de roles | Dos roles en migración aplicada al PostgreSQL temporal |
| pp. 1,3,15 | Cuenta: asignar/cambiar/revocar rol | Operador confiable fuera del frontend | Auth Dashboard + SQL privado documentado | Autoasignación denegada; provisión real pendiente |

No hay autorización de lectura mediante UUID ni correo. La RPC pública devuelve únicamente el UUID creado en su propia transacción, sin habilitar SELECT sobre solicitudes. No es una búsqueda por UUID. Campos de privilegio y estado no son parámetros de la RPC. RLS protege tablas, los permisos de columnas impiden modificar IDs y fechas internas y un trigger limita activo a administración. La asignación de roles no depende de user_metadata editable.

## Arquitectura conservada

React 19, Vite 8, JavaScript y router existente, con ruta /personal y enlace en el menú. src/BookingWidget.jsx ahora reexporta el componente central para que el formulario usado por src/pages.jsx y el componente de páginas separado tengan la misma persistencia. No se reemplazó el diseño del sitio ni se restauraron archivos eliminados por el usuario.

La UI muestra carga, catálogo vacío, fallos y referencia solo después de que la RPC devuelve un ID. Las ediciones exigen una fila afectada y reconsulta. Un fallo de red puede dejar resultado de alta incierto: no se reintenta automáticamente, y el mensaje pide revisar antes de reenviar. No se implementó idempotencia entre reintentos manuales.

## Estado inicial y límites (antes de continuar)

En la primera etapa, CLI 2.75.0 disponible, pero projects list y orgs list fallan con Access token not provided en esta sesión. No se creó ni enlazó un remoto, no se ejecutó db push y no se obtuvieron URL ni clave pública reales. .env.local no se expuso ni se rellenó con valores ficticios.

21 comprobaciones SQL satisfactorias en PGlite con roles anon/authenticated y auth.uid simulado: [salida](VERIFICACION.txt), [script](../../scripts/verify-database.mjs). Estas pruebas no validan Supabase Auth real, PostgREST, configuración Cloud ni persistencia después de reiniciar. Lint y build pasan. La revisión en navegador no se completó: el host de navegador no estaba disponible y el acceso a la app expiró esperando autorización. No hay capturas de la interfaz verificadas.

Continuación: el bloqueo de credenciales se resolvió accediendo al almacén de Windows fuera del aislamiento. Véase el estado actualizado al inicio; no repetir creación ni migración. Queda la revisión desde pantallas y la cuenta permanente del personal.

Referencias oficiales: [CLI](https://supabase.com/docs/reference/cli/introduction), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Cuenta permanente: contraseña local

La primera identidad y su rol administrador ya están creados y verificados. No se guardó el correo personal en esta documentación. Ejecutar desde react-app, sustituyendo el correo en la terminal local:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\set-admin-password.ps1 -Email "<CORREO_CONFIRMADO>"
```

El script solicita la contraseña dos veces con entrada oculta, obtiene la credencial administrativa mediante la CLI autenticada, mantiene los secretos solo en el proceso y verifica el acceso con clave pública y rol_actual. No imprime ni guarda contraseña o clave privada. Se comprobó la sintaxis de ambos scripts; el establecimiento de contraseña y login permanente esperan la ejecución local del usuario. Después acceder a /#/personal.
