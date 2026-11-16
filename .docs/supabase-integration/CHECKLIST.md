# Checklist de integración Supabase

Fecha: 2026-11-16. Alcance: [ANALISIS.md](ANALISIS.md).

- [x] Revisar el proyecto y validar el PDF. PDF original de 16 páginas, extracción FUENTE.md e inspección visual de diagramas en páginas 1 y 3.
- [x] Documentar el modelo y su correspondencia con la aplicación. ANALISIS.md distingue fuente, tipos SQL elegidos y permisos.
- [x] Crear o identificar el proyecto remoto y enlazarlo mediante CLI. Proyecto jardines-del-cerro, referencia avrozhqahmaaaqgsdwva, organización boezulhsirdfknhvshwp, región sa-east-1. Sesión de Windows accesible al ejecutar CLI fuera del aislamiento. link completado. Creación con tamaño predeterminado, sin activar servicios de pago.
- [x] Crear, aplicar y verificar migraciones y permisos. db push --dry-run --linked revisado, db push --linked --yes correcto, migration list confirma 20261116000100 local/remoto. 22 verificaciones de API remota con sesiones reales en VERIFICACION_REMOTA.txt.
- [x] Configurar el SDK y las variables de entorno locales. URL y clave publicable reales guardadas en .env.local ignorado; consultas remotas correctas. Variables de GitHub Pages pendientes si se publica.
- [ ] Integrar y comprobar cada operación CRUD requerida. Código local preparado; falta comprobar cada flujo contra remoto.
- [ ] Verificar persistencia, permisos y funcionamiento del proyecto. Lint/build, 21 comprobaciones SQL locales y 22 remotas con Auth y PostgREST pasan; recarga de interfaz pendiente.
- [x] Documentar la ejecución y los pendientes. ANALISIS.md, SUPABASE_SETUP.md, VERIFICACION.txt y este checklist.

## CRUD por entidad

Todas las casillas de extremo a extremo permanecen abiertas hasta comprobar la aplicación contra Cloud.

- [ ] Solicitud: crear pública desde formulario; confirmar referencia y reconsultar como recepción. SQL local OK.
- [ ] Solicitud: leer/listar y leer por ID con recepción; denegar anónimo y cuenta sin rol. SQL local OK.
- [ ] Solicitud: editar contacto, servicio, opciones y fecha desde /personal; comprobar tras recarga. Pendiente remoto/UI.
- [ ] Solicitud: actualizar estado, incluida cancelación; conservar fila. SQL local de cancelación OK.
- [ ] Solicitud: desactivar/reactivar solo administración. SQL local de desactivación y denegación recepción OK.
- [ ] Solicitud: DELETE físico. No aplica como operación permitida; se verificó denegación SQL local, falta remoto.
- [ ] Servicio: crear como administrador y rechazar recepción. SQL local OK, falta flujo remoto.
- [ ] Servicio: leer catálogo activo públicamente y completo con personal. SQL local OK.
- [ ] Servicio: editar nombre/opciones y desactivar/reactivar como administrador. SQL local de edición/desactivación OK.
- [ ] Servicio: DELETE físico. No habilitado; se usa desactivación lógica.
- [ ] Rol: alta inicial por migración y lectura autenticada. SQL local aplicado; Cloud pendiente.
- [ ] Rol: editar/eliminar desde navegador. No aplica: catálogo fijo protegido, sin CRUD público.
- [ ] Cuenta: crear identidad Auth y asignar rol desde operador confiable. Falta remoto; procedimiento en SUPABASE_SETUP.md.
- [ ] Cuenta: consultar asignación propia y rechazar autoasignación. Prueba local de escalada denegada OK; remoto pendiente.
- [ ] Cuenta: cambiar/revocar rol. Solo SQL privado de operador; sin interfaz pública de asignación.
- [ ] Propiedad entre visitantes A/B. No aplica al modelo actual: no hay cuentas de visitantes ni FK propietario. Se verifica cuenta sin rol frente a personal en SQL temporal; prueba real de dos sesiones pendiente.

## Evidencia

- `npm.cmd run lint`: correcto.
- `npm.cmd run build`: correcto, 80 módulos en primera verificación tras integrar.
- `scripts/verify-database.mjs`: 21 comprobaciones satisfactorias en PostgreSQL temporal, salida en VERIFICACION.txt. No usa conexión privilegiada para las operaciones de anon/authenticated; el fixture inicial simula Auth.
- Supabase CLI `--help` revisado: db push usa `--linked`, no `--remote`, en versión 2.75.0.
- Revisión visual UI: pendiente. Host de navegador no disponible; acceso a aplicación del navegador expiró esperando autorización.
- Se creó y enlazó el proyecto y se aplicó la migración. 22 pruebas de negocio remotas completadas; se limpiaron exclusivamente las filas y usuarios ficticios creados. No se hicieron commits, push Git ni publicación.
- Se conservaron cambios/eliminaciones preexistentes.

## Continuación remota verificada

- [x] Alta de solicitud con clave pública y reconsulta con recepción.
- [x] Anónimo y cuenta real sin rol no consultan por UUID ni listan datos privados.
- [x] Recepción modifica nombre y cancela; una versión antigua de modificado_en no modifica filas.
- [x] Recepción no desactiva ni modifica identificadores; administración desactiva/reactiva.
- [x] Administración crea, edita y desactiva/reactiva servicio; recepción no puede crearlo.
- [x] Catálogo vuelve a consultarse con cliente nuevo y excluye inactivos.
- [x] Autoasignación de roles y DELETE físico desde aplicación rechazados.
- [x] Tres usuarios Auth temporales y filas ficticias limpiados tras pruebas.
- [x] Primera identidad permanente creada para el correo confirmado por el usuario y asignación administrador comprobada por reconsulta; sin invitaciones ni duplicados.
- [x] Contraseña aleatoria establecida por solicitud del usuario; guardada solo en .admin-credentials.local ignorado por Git. Inicio de sesión real con clave pública y rol administrador comprobados; sesión de prueba cerrada.
- [ ] Confirmar plan/cupo desde panel: CLI no expone facturación; no se seleccionaron tamaños ni servicios de pago.
- [ ] Verificación en navegador: host no disponible también en esta continuación; los flujos UI permanecen sin marcar.

## Siguiente acción para retomar

1. Ejecutar scripts/set-admin-password.ps1 localmente con el correo confirmado para establecer contraseña e iniciar una sesión de comprobación; la identidad y el rol ya están creados.
2. Revisar /contacto y /personal en navegador con conexión real, recargar y comprobar cada flujo señalado arriba. No repetir creación del proyecto ni migración aplicada.
3. Si se publica, configurar las dos Variables de GitHub y recompilar. No hay despliegue autorizado pendiente de ejecución automática.
4. Las casillas de CRUD anteriores describen extremo a extremo desde pantalla: siguen abiertas hasta revisar la interfaz. Las pruebas API remotas están registradas por separado.

## Cuenta permanente: contraseña local

La primera identidad y su rol administrador ya están creados y verificados. No se guardó el correo personal en esta documentación. Ejecutar desde react-app, sustituyendo el correo en la terminal local:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\set-admin-password.ps1 -Email "<CORREO_CONFIRMADO>"
```

El script solicita la contraseña dos veces con entrada oculta, obtiene la credencial administrativa mediante la CLI autenticada, mantiene los secretos solo en el proceso y verifica el acceso con clave pública y rol_actual. No imprime ni guarda contraseña o clave privada. Se comprobó la sintaxis de ambos scripts; el establecimiento de contraseña y login permanente esperan la ejecución local del usuario. Después acceder a /#/personal.

## Publicaci?n en repositorio

- Variables p?blicas VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY configuradas en GitHub Actions.
- Lint y build correctos antes de subir. Se excluyen .env.local, .admin-credentials.local y supabase/.temp.
- Se suben c?digo, migraci?n, scripts y documentaci?n de integraci?n. Eliminaciones previas de docs/legacy y docs/Libreria de componentes permanecen fuera de este commit.
