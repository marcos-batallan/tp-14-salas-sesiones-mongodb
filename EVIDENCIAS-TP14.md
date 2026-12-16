# Evidencias de TP14 -- Reserva de salas con sesiones y MongoDB

> **Anexo de evidencias de pruebas y comprobaciones.** Este documento
> complementa el README del proyecto. Registra los resultados observados
> durante las pruebas de API, navegador, persistencia en MongoDB e
> instalación/verificación técnica.

## 1. Alcance y criterios de registro

El objetivo de este anexo es dejar constancia de las pruebas realizadas
sobre el proyecto **TP14 -- Reserva de salas con sesiones y MongoDB**,
incluyendo las respuestas HTTP, los mensajes obtenidos, los datos
utilizados y las comprobaciones posteriores.

Se aplicaron los siguientes criterios:

-   Se registran resultados efectivamente observados en Postman,
    navegador, terminal o MongoDB.
-   Se diferencia el resultado esperado del resultado obtenido cuando
    corresponde.
-   Los datos de prueba son ficticios.
-   No se incluyen contraseñas, hashes, cookies de sesión, valores de
    `.env`, URI de conexión ni otros secretos.
-   Las operaciones destructivas se realizaron únicamente sobre
    registros creados para las pruebas y después de confirmar su
    eliminación.
-   La reserva inicial de Laura se conservó sin modificaciones.
-   No se realizaron cambios en los archivos existentes del proyecto
    para preparar este anexo. La única incorporación prevista es este
    archivo `EVIDENCIAS-TP14.md`.

Este anexo documenta el comportamiento del TP14. No deben atribuirse a
esta versión características incorporadas en etapas posteriores, como
protección CSRF, limitación de intentos de inicio de sesión, Helmet o
permisos de modificación por propietario.

## 2. Entorno y datos de prueba

### 2.1. Proyecto

-   Proyecto: `tp-14-salas-sesiones-mongodb`
-   Tecnologías principales: Node.js, Express, EJS, MongoDB, Mongoose y
    sesiones.
-   Servidor local: `http://localhost:3000`
-   Colección utilizada para las reservas: `reservas`.
-   Cookie de sesión: `reservas.sid`.

La configuración privada se mantuvo en el archivo `.env`. No se
reproduce su contenido en este documento.

### 2.2. Datos utilizados

Se trabajó con los siguientes datos ficticios:

  --------------------------------------------------------------------------
  Usuario / estudiante    Email                      Uso en las pruebas
  ----------------------- -------------------------- -----------------------
  Alumno 1                `alumno1@example.com`      Registro, inicio de
                                                     sesión y operaciones
                                                     autenticadas

  Alumno 2                `alumno2@example.com`      Intento de registro con
                                                     contraseña insuficiente

  Laura                   `laura@example.com`        Registro preexistente
                                                     utilizado para
                                                     consultas y pruebas de
                                                     protección

  Alumno 1 WEB            `alumno1web@example.com`   Reserva creada,
                                                     editada, confirmada y
                                                     eliminada desde el
                                                     navegador
  --------------------------------------------------------------------------

No se documentan contraseñas ni datos secretos.

### 2.3. Reserva preexistente preservada

Durante las pruebas se utilizó como referencia la siguiente reserva:

  Campo     -   Valor
  ------------ ----------------------------
  ID           `6b0d7f1f3627b92ad911e1f9`  
  Estudiante   `Laura`  
  Email        `laura@example.com`  
  Sala         `Sala Norte`  
  Fecha        `2026-12-05`  
  Turno        `Mañana`  
  Personas     `3`  
  Estado       `pendiente`

Esta reserva se consultó mediante la API y se utilizó para comprobar
respuestas de acceso sin sesión. No se modificó ni eliminó.

## 3. Registro, inicio y consulta de sesión

### 3.1. Registro correcto

**Solicitud:** `POST /api/auth/registro`

**Datos:** registro de `alumno1@example.com` con una contraseña elegida
para la prueba.

**Resultado observado:** `201 Created`.

La respuesta devolvió el usuario creado con:

-   ID: `6b21252a95c57a55436c6b71`
-   Email: `alumno1@example.com`

La comprobación posterior en MongoDB permitió verificar la existencia
del documento de usuario y de un campo de hash de contraseña. El valor
del hash no se reproduce.

### 3.2. Registro con email duplicado

**Solicitud:** `POST /api/auth/registro`

**Resultado observado:** `409 Conflict`.

Respuesta:

``` json
{
  "error": "No se pudo registrar ese email. Usá otro o iniciá sesión."
}
```

Se comprobó que el sistema rechazó el registro duplicado.

### 3.3. Registro con contraseña insuficiente

**Solicitud:** `POST /api/auth/registro`

**Email utilizado:** `alumno2@example.com`

**Resultado observado:** `400 Bad Request`.

Respuesta:

``` json
{
  "error": "La contraseña debe tener al menos 12 caracteres y no superar 72 bytes."
}
```

La validación rechazó la contraseña que no cumplía la longitud mínima.

### 3.4. Inicio de sesión correcto

**Solicitud:** `POST /api/auth/login`

**Resultado observado:** `200 OK`.

La respuesta identificó al usuario `alumno1@example.com`. El servidor
estableció la cookie de sesión `reservas.sid`. El valor de la cookie se
omite.

### 3.5. Consulta de sesión activa

**Solicitud:** `GET /api/auth/sesion`

**Resultado observado:** `200 OK`.

La respuesta devolvió los datos del usuario autenticado
(`alumno1@example.com`).

### 3.6. Inicio de sesión con credenciales incorrectas

**Solicitud:** `POST /api/auth/login`

**Resultado observado:** `401 Unauthorized`.

Respuesta:

``` json
{
  "error": "Email o contraseña incorrectos."
}
```

A continuación se volvió a consultar `GET /api/auth/sesion` con la
sesión que ya estaba establecida. La respuesta fue `200 OK` y conservó
al usuario autenticado. Por lo tanto, el intento fallido no reemplazó la
sesión previa.

## 4. Consultas públicas de reservas

Las consultas de lectura se probaron sin sesión.

  -------------------------------------------------------------------------------------------------
  Solicitud                                                         Resultado Observación
  ---------------------------------------------- ---------------------------- ---------------------
  `GET /api/reservas`                                                `200 OK` Devolvió la reserva
                                                                              de Laura y los datos
                                                                              de paginación: página
                                                                              1, límite 2, total 1
                                                                              y páginas 1.

  `GET /api/reservas/consulta?q=Laura`                               `200 OK` Devolvió la reserva
                                                                              de Laura como
                                                                              resultado de la
                                                                              búsqueda.

  `GET /api/reservas/6b0d7f1f3627b92ad911e1f9`                       `200 OK` Devolvió la reserva
                                                                              identificada por ese
                                                                              ID.

  `GET /api/reservas/000000000000000000000000`                `404 Not Found` Respondió que la
                                                                              reserva no fue
                                                                              encontrada.

  `GET /api/reservas/123`                                   `400 Bad Request` Rechazó el
                                                                              identificador mal
                                                                              formado.

  -------------------------------------------------------------------------------------------------

Respuestas de error observadas:

**ID inexistente:**

``` json
{
  "error": "Reserva no encontrada."
}
```

**ID mal formado:**

``` json
{
  "error": "El identificador debe tener 24 caracteres hexadecimales.",
  "campos": []
}
```

### 4.1. Búsquedas por estudiante

**Diferencia entre listado y búsqueda de reservas:** La API separa las operaciones
de listado y búsqueda en dos endpoints. `GET /api/reservas` permite obtener el listado 
de reservas aplicando criterios de sala, orden y paginación, pero no procesa el 
parámetro `q`. Para realizar búsquedas por `estudiante` se utiliza `GET /api/reservas/consulta`, 
que recibe dicho parámetro y filtra los resultados por ese campo.

Las pruebas realizadas demostraron que la búsqueda admite coincidencias parciales y no 
distingue entre mayúsculas y minúsculas. Por ejemplo, las solicitudes 
`GET /api/reservas/consulta?q=lau` y `GET /api/reservas/consulta?q=LAU` devolvieron la 
reserva de «Laura», ambas con `200 OK`. También se comprobó que, cuando el término no 
encuentra coincidencias, como en `q=Marcos`, la API responde con `200 OK` y devuelve 
`datos: []`, `total: 0` y `paginas: 0`, manteniendo `pagina: 1` y `limite: 2`.

Además, el servicio escapa los caracteres especiales antes de construir la expresión 
regular de búsqueda. De esta manera, dichos caracteres se interpretan literalmente y 
no como operadores de expresiones regulares, evitando coincidencias no deseadas.

Se realizaron pruebas adicionales sobre `GET /api/reservas/consulta` para comprobar el 
comportamiento del parámetro `q`.

- `q=lau`: devolvió la reserva de «Laura», demostrando que admite coincidencias parciales.
- `q=LAU`: devolvió la misma reserva, demostrando que no distingue entre mayúsculas y minúsculas.
- `q=Marcos`: respondió `200 OK` con `datos: []`, `total: 0` y `paginas: 0`, manteniendo 
`pagina: 1` y `limite: 2`.
- `q=lau.ra`: respondió `200 OK` sin resultados. Esta prueba permitió comprobar que el punto se 
interpreta literalmente y no como un operador de expresión regular.

El comportamiento se implementa mediante la función `escaparTexto()`, que protege los caracteres 
especiales antes de construir el filtro `$regex` de MongoDB. La opción `$options: "i"` permite 
realizar las búsquedas sin distinguir mayúsculas y minúsculas.

## 5. Protección de operaciones API sin sesión

Se eliminó la cookie de sesión de Postman para comprobar el
comportamiento sin autenticación.

  ----------------------------------------------------------------------------------------------------------------------------
  Solicitud                                       Resultado Respuesta / observación
  ---------------------------- ---------------------------- ------------------------------------------------------------------
  `GET /api/auth/sesion`                 `401 Unauthorized` `{"error":"No hay una sesión iniciada."}`

  `GET /api/reservas`                              `200 OK` La consulta de reservas permaneció pública.

  `POST /api/reservas`                   `401 Unauthorized` `{"error":"Necesitás iniciar sesión para modificar los datos."}`

  `PUT /api/reservas/:id`                `401 Unauthorized` Requirió iniciar sesión.

  `PATCH /api/reservas/:id`              `401 Unauthorized` Requirió iniciar sesión.

  `DELETE /api/reservas/:id`             `401 Unauthorized` Requirió iniciar sesión.

  ----------------------------------------------------------------------------------------------------------------------------

Para las pruebas PUT, PATCH y DELETE sin sesión se utilizó como
referencia la reserva de Laura. La reserva permaneció intacta.

**Conclusión:** las consultas GET de reservas probadas fueron accesibles
sin sesión, mientras que las operaciones de escritura y la consulta de
sesión requirieron autenticación.

## 6. Validaciones de creación mediante API

Las pruebas de creación se realizaron con una sesión activa.

### 6.1. Envío de objeto vacío

**Solicitud:** `POST /api/reservas` con `{}`.

**Resultado observado:** `400 Bad Request`.

Se devolvieron errores para los campos obligatorios y las reglas de
validación:

-   estudiante obligatorio;
-   email obligatorio;
-   sala permitida;
-   fecha obligatoria;
-   turno permitido;
-   personas debe ser un entero entre 1 y 6.

### 6.2. Cantidad de personas fuera del rango

    Valor enviado           Resultado Mensaje observado
  --------------- ------------------- ------------------------------------------
                7   `400 Bad Request` Personas debe ser un entero entre 1 y 6.
                0   `400 Bad Request` Personas debe ser un entero entre 1 y 6.
              2.5   `400 Bad Request` Personas debe ser un entero entre 1 y 6.

### 6.3. Cantidades válidas

Se enviaron dos solicitudes válidas:

    Personas       Resultado ID creado
  ---------- --------------- ----------------------------
           1   `201 Created` `6b21374b95c57a55436c6b73`
           6   `201 Created` `6b2137cd95c57a55436c6b74`

Ambas reservas quedaron asociadas a `Alumno 1`, con email
`alumno1@example.com`, Sala Norte, fecha `2026-12-20`, turno Mañana y
estado inicial `pendiente`.

### 6.4. Otros datos inválidos

  ------------------------------------------------------------------------
  Dato enviado                             Resultado Validación observada
  --------------------- ---------------------------- ---------------------
  Sala `Oeste`                     `400 Bad Request` La sala debe
                                                     pertenecer a las
                                                     opciones permitidas.

  Turno `Madrugada`                `400 Bad Request` El turno debe
                                                     pertenecer a las
                                                     opciones permitidas.

  Estudiante vacío                 `400 Bad Request` El nombre del
                                                     estudiante es
                                                     obligatorio.

  ------------------------------------------------------------------------

### 6.5. Alcance de la validación de fecha

En este proyecto la fecha se trata como un texto obligatorio y no vacío.
La validación heredada de TPs anteriores no comprueba que el texto
represente una fecha real del calendario, que sea futura ni que
corresponda a una zona horaria determinada.

Durante una prueba se envió el texto `fecha-invalida` y la API lo
aceptó. Dicha prueba no se considera superada de validación de fechas 
y no se utiliza para afirmar que exista validación calendárica. 
El registro exploratorio fue eliminado posteriormente.

## 7. Actualización mediante PUT y PATCH

Las pruebas se realizaron sobre la reserva de prueba con ID
`6b21374b95c57a55436c6b73`.

### 7.1. PUT completo correcto

Se envió una representación completa de la reserva, incluyendo el campo
`estado`, con un cambio de `personas` de 1 a 2.

**Resultado observado:** `200 OK`.

La respuesta devolvió la representación actualizada. Una consulta GET
posterior devolvió `200 OK` y confirmó que `personas` había quedado en
2.

### 7.2. PATCH correcto de cantidad de personas

Se envió:

``` json
{
  "personas": 3
}
```

**Resultado observado:** `200 OK`.

La consulta GET posterior devolvió `200 OK` y confirmó `personas: 3`,
conservando los demás datos.

### 7.3. PUT incompleto

Se envió un PUT sin el campo `estado`.

**Resultado observado:** `400 Bad Request`.

Respuesta:

``` json
{
  "error": "Estado debe ser pendiente o confirmada."
}
```

La consulta GET posterior devolvió `200 OK` y comprobó que la reserva
conservaba `personas: 3`, `estado: pendiente` y los demás datos
anteriores. El intento rechazado no produjo una actualización parcial.

### 7.4. PATCH vacío

Se envió:

``` json
{}
```

**Resultado observado:** `400 Bad Request`.

Respuesta:

``` json
{
  "error": "Enviá personas o estado."
}
```

### 7.5. PATCH con un campo no permitido

Se envió:

``` json
{
  "estudiante": "Alumno Modificado"
}
```

**Resultado observado:** `400 Bad Request`.

Respuesta:

``` json
{
  "error": "Sólo se pueden cambiar personas y estado."
}
```

La consulta GET posterior devolvió `200 OK` y confirmó que el estudiante
seguía siendo `Alumno 1`, con `personas: 3` y `estado: pendiente`.

### 7.6. PATCH correcto de estado

Se envió:

``` json
{
  "estado": "confirmada"
}
```

**Resultado observado:** `200 OK`.

La respuesta y una consulta GET posterior confirmaron
`estado: confirmada` y `personas: 3`.

### 7.7. PATCH con estado no permitido

Se envió:

``` json
{
  "estado": "cancelada"
}
```

**Resultado observado:** `400 Bad Request`.

Respuesta:

``` json
{
  "error": "Estado debe ser pendiente o confirmada."
}
```

La consulta GET posterior devolvió `200 OK` y confirmó que el estado
continuaba en `confirmada`.

### 7.8. PATCH con cantidad fuera de rango o no entera

    Valor enviado           Resultado Mensaje observado
  --------------- ------------------- ------------------------------------------
                7   `400 Bad Request` Personas debe ser un entero entre 1 y 6.
              2.5   `400 Bad Request` Personas debe ser un entero entre 1 y 6.

En ambos casos, una consulta GET posterior confirmó que la reserva
conservaba `personas: 3` y `estado: confirmada`.

## 8. Eliminación mediante API

Se eliminó la reserva de prueba `6b21374b95c57a55436c6b73`.

  Solicitud                                                  Resultado
  ------------------------------------------------- ------------------
  
  DELETE /api/reservas/6b21374b95c57a55436c6b73     `204 No Content`
  GET posterior de la misma reserva                    `404 Not Found`

Respuesta posterior:

``` json
{
  "error": "Reserva no encontrada."
}
```

La consulta posterior confirmó que el registro eliminado ya no estaba
disponible.

## 9. Pruebas desde el navegador

Además de las pruebas API, se verificaron las rutas y los formularios
web desde el navegador.

### 9.1. Acceso a formularios sin sesión

Con la sesión cerrada en el navegador, se intentó acceder a las
siguientes rutas:

  ------------------------------------------------------------------------------------------------------
  Ruta                                                           Respuesta inicial Redirección observada
  --------------------------------------------------- ---------------------------- ---------------------
  `GET /reservas/nueva`                                            `303 See Other` `GET /auth/login` →
                                                                                   `200 OK`

  `GET /reservas/6b0d7f1f3627b92ad911e1f9/editar`                  `303 See Other` `GET /auth/login` →
                                                                                   `200 OK`

  `GET /reservas/6b0d7f1f3627b92ad911e1f9/estado`                  `303 See Other` `GET /auth/login` →
                                                                                   `200 OK`

  `GET /reservas/6b0d7f1f3627b92ad911e1f9/eliminar`                `303 See Other` `GET /auth/login` →
                                                                                   `200 OK`
                                                                                   
  ------------------------------------------------------------------------------------------------------

La reserva de Laura utilizada en estas rutas permaneció sin modificaciones.

### 9.2. Intento de creación web sin sesión

Se envió `POST /reservas` desde Postman sin sesión y sin cuerpo.

**Resultado observado:** `303 See Other`.

La respuesta indicó la redirección a `/auth/login`. No se creó ninguna
reserva.

### 9.3. Inicio de sesión desde el navegador

Se inició sesión desde `http://localhost:3000/auth/login` con el usuario
de prueba `alumno1@example.com`.

La terminal registró:

``` text
GET /reservas 200
```

El navegador mostró la página "Reservas de salas", el enlace "Nueva
reserva" y el listado con 2 reservas.

### 9.4. Creación de reserva desde el navegador

Se abrió el formulario de nueva reserva y se completó con estos datos:

  Campo     -   Valor ingresado
  ------------ --------------------------
  Estudiante   `Alumno 1 Web`  
  Email        `alumno1web@example.com`  
  Sala         `Sala Sur`  
  Fecha        `2026-12-22`  
  Turno        `Tarde`  
  Personas     `2`

La terminal registró la carga del formulario y el envío:

``` text
GET /reservas/nueva 200

POST /reservas 302

GET /reservas 200
```

El navegador mostró `Reservas encontradas: 3`.

La reserva creada recibió el ID:

`6b214d0295c57a55436c6b76`

**Dato observado en el detalle:** el nombre que se mostró posteriormente
fue `Alumno 1 WEB`. Se conserva aquí el valor mostrado por la
aplicación, aunque el usuario indicó que había ingresado `Alumno Web`.

### 9.5. Edición desde el navegador

Se abrió el formulario de edición de la reserva recién creada. El
formulario cargó los valores anteriores.

La terminal registró:

``` text
GET /reservas/6b214d0295c57a55436c6b76/editar 200

POST /reservas/6b214d0295c57a55436c6b76/editar 303

GET /reservas/6b214d0295c57a55436c6b76 200
```

Se cambió únicamente la cantidad de personas de 2 a 3.

El detalle mostró:

  Campo     -   Valor observado
  ------------ --------------------------
  Estudiante   `Alumno 1 WEB`  
  Email        `alumno1web@example.com`  
  Sala         `Sala Sur`  
  Fecha        `2026-12-22`  
  Turno        `Tarde`  
  Personas     `3`  
  Estado       `pendiente`

La actualización web se realizó mediante el formulario y su solicitud
POST. No debe confundirse con la operación PUT de la API.

### 9.6. Cambio de estado desde el navegador

Se abrió el formulario de cambio de estado:

``` text
GET /reservas/6b214d0295c57a55436c6b76/estado 200
```

Se seleccionó el estado `confirmada` y se envió el formulario.

La terminal registró:

``` text
POST /reservas/6b214d0295c57a55436c6b76/estado 303

GET /reservas/6b214d0295c57a55436c6b76 200
```

El detalle mostró:

  Campo     -   Valor observado
  ------------ --------------------------
  Estudiante   `Alumno 1 WEB`  
  Email        `alumno1web@example.com`  
  Sala         `Sala Sur`  
  Fecha        `2026-12-22`  
  Turno        `Tarde`  
  Personas     `3`  
  Estado       `confirmada`

Se comprobó que el nuevo estado quedó reflejado en el detalle de la
reserva.

### 9.7. Formulario de confirmación de eliminación

Se accedió al formulario de eliminación de la reserva creada para la
prueba.

``` text
GET /reservas/6b214d0295c57a55436c6b76/eliminar 200
ID: BIB-0123
```

El navegador mostró una pantalla de confirmación con:

-   el identificador de la reserva;
-   el estudiante;
-   la sala;
-   la fecha;
-   el turno;
-   una advertencia de que la acción era permanente;
-   las opciones para confirmar o cancelar.

En este punto la reserva todavía no había sido eliminada.

### 9.8. Confirmación de eliminación desde el navegador

Después de confirmar la operación, la terminal registró:

``` text
POST /reservas/6b214d0295c57a55436c6b76/eliminar 303

GET /reservas 200
```

El navegador mostró:

``` text
Reservas encontradas: 2
```

El listado pasó de 3 reservas a 2.

## 10. Comprobación final de persistencia en MongoDB

Después de la eliminación web se consultó la colección `reservas` en
MongoDB.

Se encontraron exactamente los dos documentos siguientes:

### Documento 1

``` javascript
{
  _id: ObjectId('6b0d7f1f3627b92ad911e1f9'),
  estudiante: 'Laura',
  email: 'laura@example.com',
  sala: 'Sala Norte',
  fecha: '2026-12-05',
  turno: 'Mañana',
  personas: NumberInt('3'),
  estado: 'pendiente',
  __v: NumberInt('0')
}
```

### Documento 2

``` javascript
{
  _id: ObjectId('6b2137cd95c57a55436c6b74'),
  estudiante: 'Alumno 1',
  email: 'alumno1@example.com',
  sala: 'Sala Norte',
  fecha: '2026-12-20',
  turno: 'Mañana',
  personas: NumberInt('6'),
  estado: 'pendiente',
  __v: NumberInt('0')
}
```

No apareció el documento de la reserva eliminada desde el navegador:

`6b214d0295c57a55436c6b76` --- Alumno 1 WEB.

La consulta de MongoDB coincide con el resultado del navegador
(`Reservas encontradas: 2`). También confirma que la reserva de Laura y
la reserva de prueba restante se conservaron.

## 11. Instalación reproducible y comprobaciones técnicas finales

Estas comprobaciones se realizaron al finalizar las pruebas funcionales.

### 11.1. Instalación con `npm ci`

Se ejecutó desde la carpeta raíz del proyecto:

``` bash
npm ci
```

Resultado observado:

``` text
added 189 packages, and audited 190 packages in 44s

49 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 high, 3 critical)
```

La instalación finalizó correctamente. El comando reconstruyó
`node_modules` a partir de `package-lock.json`.

El resumen de vulnerabilidades fue un aviso emitido por npm durante la
auditoría automática de la instalación. En esta etapa no se ejecutaron
`npm audit fix` ni `npm audit fix --force`, no se actualizaron
dependencias y no se investigaron ni corrigieron esas vulnerabilidades.
El resultado se registra para mantener fidelidad con la salida
observada, sin ampliar el alcance de este anexo.

### 11.2. Formato con Prettier

Se ejecutó:

``` bash
npm run format
```

El script procesó los archivos de `src` y `scripts`. Los 25 archivos
informaron `(unchanged)`, por lo que Prettier no necesitó modificarlos.

### 11.3. Verificación de formato y ESLint

Se ejecutó:

``` bash
npm run check
```

La salida incluyó:

``` text
Checking formatting...
All matched files use Prettier code style!
```

A continuación se ejecutó:

``` text
eslint src scripts
```

El proceso terminó y devolvió el indicador de comandos sin mostrar
errores.

### 11.4. Conexión con MongoDB

Se ejecutó:

``` bash
node --env-file=.env scripts/comprobar-conexion.js
```

Resultado observado:

``` text
Conexión con MongoDB establecida
```

### 11.5. Inicio de la aplicación

Se ejecutó:

``` bash
node --env-file=.env src/index.js
```

Resultado observado:

``` text
Aplicación disponible en http://localhost:3000
```

La aplicación inició correctamente después de reconstruir las
dependencias.

## 12. Resumen de resultados

  -----------------------------------------------------------------------
  Área                    Comprobación            Resultado
  ----------------------- ----------------------- -----------------------
  Autenticación           Registro correcto,      Verificado
                          duplicado y contraseña  
                          insuficiente            

  Sesiones                Inicio correcto,        Verificado
                          consulta de sesión y    
                          credenciales            
                          incorrectas             

  Consultas               Listado, búsqueda,      Verificado
                          consulta por ID y       
                          errores de              
                          identificador           

  Protección API          Operaciones de          Rechazadas con `401`
                          escritura sin sesión    

  Creación                Campos obligatorios,    Verificado
                          rangos y opciones       
                          permitidas              

  PUT                     Reemplazo completo y    Verificado
                          rechazo de datos        
                          incompletos             

  PATCH                   Actualizaciones         Verificado
                          permitidas y rechazo de 
                          campos/valores          
                          inválidos               

  DELETE API              Eliminación y consulta  Verificado
                          posterior               

  Formularios web         Acceso sin sesión y     Verificado
                          redirección al login    

  Operaciones web         Creación, edición,      Verificado
                          cambio de estado y      
                          eliminación             

  Persistencia            Comprobación final de   Verificado
                          documentos en MongoDB   

  Instalación             `npm ci`                Completado

  Formato                 `npm run format` y      Correcto
                          `npm run check`         

  Lint                    ESLint mediante         Finalizó sin errores
                          `npm run check`         

  Conexión                Script de comprobación  Correcto
                          de MongoDB              

  Inicio                  Ejecución de            Correcto
                          `src/index.js`          
  -----------------------------------------------------------------------

## 13. Conclusión

Las pruebas registradas permitieron comprobar el funcionamiento de los
flujos principales de autenticación, sesiones, consultas, validaciones,
operaciones de modificación y eliminación, tanto mediante la API como
desde el navegador.

Las consultas posteriores y la inspección final de MongoDB permitieron
comprobar la persistencia de los cambios y la eliminación de los
registros de prueba seleccionados, preservando los documentos que debían
permanecer.

Finalmente, la instalación reproducible mediante `npm ci`, la
verificación de formato y lint, la conexión con MongoDB y el inicio de
la aplicación se completaron correctamente.

Este anexo reúne los resultados observados y complementa el README sin
modificar los archivos existentes del proyecto.
