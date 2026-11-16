# Supabase: instalación, ejecución y despliegue

Estado actualizado: proyecto remoto jardines-del-cerro (**avrozhqahmaaaqgsdwva**) creado y enlazado en sa-east-1; migración 20261116000100 aplicada y confirmada en historial remoto. URL y clave publicable guardadas en .env.local. Pasaron 22 comprobaciones remotas con sesiones reales; datos ficticios limpiados. CLI autenticada accesible fuera del aislamiento. Pendientes: cuenta permanente del personal, revisión visual, corroboración del plan en el panel y Variables de GitHub si se publica.

Ver [análisis](.docs/supabase-integration/ANALISIS.md) y [checklist](.docs/supabase-integration/CHECKLIST.md).

## Ejecutar localmente

```powershell
npm.cmd ci
# Si no existe .env.local, copiar .env.example sin sobrescribir valores existentes.
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
```

Completar localmente `.env.local` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` del proyecto correcto. La clave debe comenzar por `sb_publishable_`; el cliente existente acepta HTTPS *.supabase.co. Reiniciar Vite tras cambiar variables. No colocar tokens CLI, contraseña de base ni service_role en variables VITE_. Los archivos de entorno reales están ignorados por Git.

El formulario `/contacto` requiere catálogo remoto: sin configuración muestra error y no simula un guardado ni abre un correo. `/personal` permite iniciar sesión al personal ya provisionado. El visitante no necesita cuenta.

## Remoto existente: no volver a crear

[Panel](https://supabase.com/dashboard/project/avrozhqahmaaaqgsdwva). La migración de esta entrega ya está aplicada. Los pasos siguientes se conservan como referencia; omitir creación, init y push de migraciones ya registradas.

## Comandos de referencia

Desde react-app, usar npm.cmd/npx.cmd porque PowerShell bloquea los wrappers .ps1. CLI instalada 2.75.0:

```powershell
npx.cmd --no-install supabase --version
npx.cmd --no-install supabase login
npx.cmd --no-install supabase orgs list
npx.cmd --no-install supabase projects list
npx.cmd --no-install supabase projects create --help
npx.cmd --no-install supabase link --help
```

Completar login en la máquina, sin enviar tokens al chat. Revisar la organización y el plan gratuito, cupo y proyectos existentes. Reutilizar únicamente un proyecto comprobado para esta aplicación; si hay varias organizaciones posibles, resolver la selección antes de crear. Nombre propuesto: jardines-del-cerro; región propuesta: sa-east-1 por proximidad a Bolivia, validando que figure disponible antes de crear. No seleccionar tamaño de instancia de pago. Si el plan/cupo no es verificable, no crear.

Esta versión muestra `--db-password` para crear: revisar su mecanismo interactivo y proporcionar la contraseña localmente, sin escribirla en instrucciones, historial, archivos públicos ni argumentos visibles. La creación real ya está verificada; la facturación requiere corroboración en el panel. `supabase init` ya se ejecutó; no repetirlo. No hace falta Docker ni `supabase start`.

Cuando se disponga del destino real:

```powershell
npx.cmd --no-install supabase link --project-ref <REFERENCIA_REAL>
npx.cmd --no-install supabase db push --help
npx.cmd --no-install supabase db push --dry-run --linked
npx.cmd --no-install supabase db push --linked
npx.cmd --no-install supabase migration list --linked
```

Comprobar la referencia enlazada y el esquema existente antes de push. Si ya hay tablas con esos nombres, reconciliar con una nueva decisión/migración sin borrar datos. El dry-run no valida todo el SQL. No marcar éxito hasta verificar tablas, relaciones, funciones, RLS y permisos del remoto.

`supabase/migrations/20261116000100_solicitudes.sql` crea servicio, solicitud_servicio, rol y cuenta, RLS, RPC de alta y catálogo inicial de cuatro servicios. La migración se ejecuta una vez según historial CLI. El catálogo usa ON CONFLICT(clave) DO NOTHING y no hay semilla separada. No es necesario ejecutar seed.sql ni asumir que db push lo ejecuta. Cambiar migraciones ya aplicadas requiere una migración nueva.

No se cambió Auth/config Cloud ni se ejecutó config push: el acceso usa correo/contraseña de cuentas existentes sin flujo de registro público en la aplicación. Crear identidades de personal mediante Auth Dashboard y comprobar que el proveedor de email esté habilitado. No se necesitan redirecciones nuevas para signInWithPassword; no publicar config.toml completo sin revisar diferencias remotas.

## Provisionar personal de forma confiable

Crear dos usuarios ficticios para pruebas de recepción y administración mediante Auth Dashboard. Las contraseñas se introducen localmente, nunca en el chat ni en Git. Después, un operador con acceso privado a SQL asigna cada UUID REAL:

```sql
-- Sustituir en el editor SQL privado; no en frontend ni en claves VITE_.
insert into public.cuenta(cuenta_id,rol_id)
select '<UUID_REAL_AUTH>'::uuid, rol_id
from public.rol where nombre = 'recepcion'
on conflict (cuenta_id) do update set rol_id = excluded.rol_id;
```

Para administración cambiar nombre a administrador. Para revocar acceso, eliminar exclusivamente su asignación de public.cuenta mediante operador privado. No hay endpoint de autoasignación, y user_metadata no concede privilegios. Tras revocar, comprobar de nuevo las consultas con la sesión de ese usuario: rol_actual consulta la asignación actual, no un rol almacenado en el JWT.

Roles fijos no se editan desde la web. Cuenta es una asignación a auth.users, que conserva identidad y contraseña fuera de las tablas públicas. El modelo no vincula solicitudes a propietarios visitantes: toda solicitud es privada para el personal autorizado.

## GitHub Pages

En Settings → Secrets and variables → Actions → Variables, configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. El workflow ya las pasa al build. Son valores públicos del navegador; jamás usar una clave privada. Construir/deployar nuevamente para que se incorporen. No se modificaron variables del repositorio remoto ni se publicó el sitio.

Acceder a `/#/personal` o al enlace Acceso del personal; respetar el prefijo del repositorio en GitHub Pages.

## Verificación realizada

Lint y compilación correctos. Prueba PostgreSQL temporal: 21 comprobaciones en [VERIFICACION.txt](.docs/supabase-integration/VERIFICACION.txt). Se usó PGlite como herramienta temporal, sin añadir dependencia de ejecución. Para repetir en un entorno de desarrollo:

```powershell
npm.cmd install --no-save --package-lock=false @electric-sql/pglite
node scripts/verify-database.mjs
```

También se acepta como argumento la ruta al módulo dist/index.js de PGlite si está en un caché externo. Auth se simula solo en el fixture temporal; no ejecutar ese fixture contra la nube. La migración sí es el archivo real probado. PGlite no valida PostgREST, Supabase Auth ni persistencia después de reiniciar.

## Pruebas Cloud ejecutadas y revisión UI pendiente

Pasaron 22 comprobaciones de API con Auth real: [.docs/supabase-integration/VERIFICACION_REMOTA.txt](.docs/supabase-integration/VERIFICACION_REMOTA.txt). Script: scripts/verify-remote.mjs. Para repetirlo se requiere SUPABASE_TEST_SERVICE_KEY solo en el proceso privado; nunca configurarla como VITE_ ni persistirla. El script crea y limpia únicamente sus propios usuarios y filas ficticias.

Los siguientes pasos desde las pantallas todavía requieren revisión visual:

1. Crear solicitud ficticia en /contacto y guardar su referencia; comprobar lectura con recepción y persistencia tras recarga.
2. Anónimo no puede listar ni leer la solicitud por UUID; cuenta autenticada sin asignación tampoco. Probar con clave pública y sesiones reales, sin service_role.
3. Recepción edita datos y cancela. Recargar y comprobar; intento de desactivar debe fallar también mediante API directa.
4. Administración desactiva/reactiva, crea/edita/desactiva servicios. Público solo ve servicios activos. No existe DELETE físico en la aplicación.
5. Intentar datos inválidos y opciones de otro servicio; probar cambio restaurante → piscina → restaurante; mantener contacto y vaciar opciones.
6. Rechazar autoasignación de roles y edición de identificadores, estado inicial y timestamps desde el alta pública. Probar conflicto de dos ediciones con el mismo modificado_en: la segunda debe informar que no se guardó.
7. Limpiar solo datos ficticios de esa prueba mediante operador autorizado, comprobando antes IDs y dependencias. No borrar datos existentes.

Conservación aún pendiente de decisión del responsable. No se programó purga automática. Catálogo editable puede modificar opciones futuras sin reescribir solicitudes históricas. El listado del personal muestra las 200 más recientes; paginación adicional pendiente si se requiere consultar más historial. El alta pública valida datos pero no incorpora CAPTCHA/rate limit propio. No hay reintento automático del alta: ante respuesta de red incierta, revisar antes de reenviar para evitar duplicados manuales.

Fuentes oficiales: [CLI](https://supabase.com/docs/reference/cli/introduction), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Cuenta permanente: contraseña local

La primera identidad y su rol administrador ya están creados y verificados. No se guardó el correo personal en esta documentación. Ejecutar desde react-app, sustituyendo el correo en la terminal local:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\set-admin-password.ps1 -Email "<CORREO_CONFIRMADO>"
```

El script solicita la contraseña dos veces con entrada oculta, obtiene la credencial administrativa mediante la CLI autenticada, mantiene los secretos solo en el proceso y verifica el acceso con clave pública y rol_actual. No imprime ni guarda contraseña o clave privada. Se comprobó la sintaxis de ambos scripts; el establecimiento de contraseña y login permanente esperan la ejecución local del usuario. Después acceder a /#/personal.

Actualización de cuenta: por solicitud del usuario se generó y estableció una contraseña segura. Se comprobó inicio de sesión real y rol administrador; sesión de verificación cerrada. Credenciales únicamente en .admin-credentials.local (ignorado por Git); no se imprimieron en chat. El paso de establecer contraseña ya está completado.
