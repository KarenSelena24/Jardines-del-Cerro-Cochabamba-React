# Texto extraído del PDF

## Página 1



## Página 2

H4 · Debate 3
Decisión técnica aplicada
Jardines del Cerro
Validación de solicitudes
Jardines del Cerro · H4 Debate 3   01 / 09

## Página 3

Infografía del modelo propuesto. El plazo de 12 meses es ilustrativo y requiere aprobación; RLS y persistencia aún no están implementados.

## Página 4

Objetivo de la actividad
Demostrar una mejora aplicada en el vertical slice.
Identificar el riesgo, explicar la implementación, ejecutar una prueba y documentar el
resultado.
Proponer un caso límite para el debate.
Jardines del Cerro · H4 Debate 3   02 / 09

## Página 5

Vertical slice seleccionado
Visitante   →   formulario de Solicitud de Servicio   →
preparación de correo.
Campos: nombre, teléfono, correo, servicio, personas y
horario.
El formulario no confirma reservas ni garantiza
disponibilidad.
Jardines del Cerro · H4 Debate 3   03 / 09
Captura de la documentación del proyecto

## Página 6

Riesgo inicial
Si el visitante cambia de restaurante a piscina, las opciones
anteriores podrían resultar incompatibles.
Ejemplo: servicio piscina + mesa para 4 + turno de cena.
Consecuencia: solicitudes confusas y necesidad de
aclaraciones.
Jardines del Cerro · H4 Debate 3   04 / 09
COMBINACIÓN INCOHERENTE
Servicio: piscina
Personas: mesa para 4
Horario: cena
✕   Datos que no corresponden

## Página 7

Mejora existente en React
Al cambiar de servicio, se reinician personas y horario.
Los datos de contacto se conservan.
const updateService = (event) => {
setForm((current) => ({ ...current,
servicio: event.target.value,
personas: '', horario: ''
}))
}
Jardines del Cerro · H4 Debate 3   05 / 09
CAMBIO DE SERVICIO
Restaurante
↓   Cambiar a piscina
Personas = vacío
Horario = vacío

## Página 8

Cómo funciona la solución
1. El usuario selecciona un servicio.
2. React actualiza el estado del formulario.
3. Se vacían las opciones dependientes.
4. El visitante debe seleccionar personas y horario válidos
para el nuevo servicio.
La mejora evita conservar selecciones del servicio anterior.
Jardines del Cerro · H4 Debate 3   06 / 09
1 Selección inicial
2 React actualiza estado
3 Limpieza de campos
4 Nueva selección válida

## Página 9

Caso de prueba documentado
Estado inicial: restaurante, con personas y horario
seleccionados.
Acción: cambiar el servicio a piscina.
Resultado reportado en la revisión anterior: servicio
actualizado; personas y horario vacíos; contacto
conservado.
Se reportaron cuatro comprobaciones satisfactorias con
Node.js.
Jardines del Cerro · H4 Debate 3   07 / 09
COMPROBACIONES
✓   Servicio actualizado
✓   Personas vacías
✓   Horario vacío
✓   Contacto conservado

## Página 10

Evidencia y límites
PENDIENTE PARA ESTA ENTREGA:
• Ejecutar nuevamente la prueba en la versión actual del
repositorio.
• Capturar antes y después en el navegador.
• Adjuntar salida real de la prueba.
No afirmar que RLS está implementado: API, base de datos
y autenticación estaban pendientes.
Jardines del Cerro · H4 Debate 3   08 / 09
EVIDENCIA A ADJUNTAR
01 Captura ANTES
02 Captura DESPUÉS
03 Resultado de prueba
Espacios reservados, no pruebas nuevas

## Página 11

Caso límite y conclusión
Caso límite: restaurante   →   piscina   →   restaurante.
¿Reaparecen opciones antiguas o se exige una nueva
selección?
Conclusión: limpiar campos dependientes mejora la
coherencia de las solicitudes. La validación adicional de
nombre, teléfono y opciones sigue siendo una posible
mejora futura.
Jardines del Cerro · H4 Debate 3   09 / 09
CASO LÍMITE
Restaurante
↓   Piscina
↓   Restaurante
¿Se reinician las opciones?

## Página 12

Corrección de la matriz CRUD
Retroalimentación del docente · Debate 1
Actualizar estado
Cancelar una solicitud significa cambiar su estado a
«cancelada».
No es una operación de eliminación.
Desactivar   ≠   borrar
Desactivar oculta o retira del flujo operativo.
Borrar físicamente elimina el registro de la base de
datos.
Ambas decisiones deben reflejarse de forma consistente en la matriz CRUD.

## Página 13

Acceso público, consulta privada
Diseño recomendado por el docente · pendiente de implementación
Visitante anónimo
Puede crear una solicitud.
No puede consultar el listado ni
leer por UUID.
Recepción
Puede consultar solicitudes solo
después de autenticarse y
superar la autorización.
Administrador
Permisos asignados desde una
fuente confiable, no editable por
visitantes.
Un UUID identifica un registro; NO demuestra permiso para leerlo.

## Página 14

Pruebas de seguridad por realizar
No confundir propuestas de backend con mejoras ya aplicadas en React
Prueba A · solicitudes anónimas
1. Visitante crea solicitud ficticia.
2. Intenta listar solicitudes: denegado.
3. Intenta leer por UUID: denegado.
4. Recepción autorizada sí puede leer.
Prueba B · futuras cuentas
1. Cuenta A crea una solicitud.
2. Cuenta B intenta leerla por UUID.
3. Resultado esperado: acceso denegado.
4. Cuenta A puede consultar la propia.
Estas pruebas requieren API, autenticación y políticas de autorización implementadas.

## Página 15

Roles y conservación de información
Decisiones de diseño que deben documentarse antes de activar el backend
Validación de roles
Autenticación de recepción y administración.
Rol asignado por el servidor o una tabla protegida.
Autorización verificada en cada lectura y actualización.
Conservación de datos
Definir plazo según necesidad operativa y obligaciones
aplicables.
Establecer responsable, procedimiento de eliminación
o anonimización y excepciones.
Plazo exacto: pendiente de definir.
No se presenta una política de conservación como implementada.

## Página 16

Respuesta a un compañero · caso límite
Pregunta concreta para comprobar la protección de datos
¿Qué ocurre si alguien conoce el UUID de otra solicitud?
Propongo intentar consultar una solicitud ajena mediante su identificador, primero sin sesión y después con
una cuenta distinta.
El sistema debería denegar ambos intentos y permitir la lectura solo al personal autorizado o al propietario
autenticado.
Evidencia solicitada: petición, respuesta HTTP y comprobación de que no se revelaron datos.
