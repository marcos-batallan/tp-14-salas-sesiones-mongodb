# TP14 -- Reservas con autenticación y sesiones

Aplicación web para administrar reservas de salas de estudio, desarrollada con **Node.js, Express, EJS y MongoDB** mediante Mongoose.

Este trabajo práctico amplía el TP13 incorporando **registro de usuarios, autenticación mediante contraseñas protegidas con bcrypt y administración de sesiones persistentes en MongoDB**.

La aplicación conserva las funcionalidades de reservas desarrolladas anteriormente: operaciones CRUD, búsqueda por estudiante, filtro por sala, ordenamiento y paginación, tanto desde la interfaz web como desde la API REST.

Las consultas continúan siendo públicas. Para crear, editar, cambiar el estado o eliminar reservas es necesario iniciar sesión.

## Tecnologías utilizadas

- **Node.js:** >= 22.13.0 (entorno de ejecución).
- **Express:** 5.2.1 (servidor y enrutamiento HTTP).
- **MongoDB Atlas y Mongoose:** rango declarado `^9.11.2` (persistencia de usuarios y reservas). Base de datos `reservas_salas_u14`.
- **EJS:** 6.0.1 y **express-ejs-layouts:** 2.5.1 (vistas HTML renderizadas en el servidor).
- **Morgan:** 1.12.1 (registro de solicitudes HTTP).
- **bcryptjs:** 3.0.3 (hash de contraseñas).
- **express-session:** 1.18.2 (administración de sesiones).
- **connect-mongo:** 5.1.0 (persistencia de sesiones en MongoDB).
- **Prettier:** 3.9.9 y **ESLint:** 10.12.0 (formato y análisis estático del código).
- **Postman:** herramienta opcional para probar la API REST.

## Requisitos previos

- Node.js 22.13.0 o superior.
- npm.
- Una cuenta y un clúster de MongoDB Atlas.
- Acceso de red al clúster de MongoDB Atlas.

## Instalación

Clonar el repositorio y entrar en la carpeta del proyecto:

```bash
git clone https://github.com/marcos-batallan/tp-14-salas-sesiones-mongodb.git
cd tp-14-salas-sesiones-mongodb
```

Instalar las dependencias declaradas en `package-lock.json`:

```bash
npm install
```

## Configuración del entorno

Crear un archivo `.env` a partir de `.env.example`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CLAVE@HOST/reservas_salas_u14?retryWrites=true&w=majority
SESSION_SECRET=
```

Reemplazar `USUARIO`, `CLAVE` y `HOST` por los datos de conexión correspondientes. La URI debe apuntar a la base de datos `reservas_salas_u14`.

Generar un secreto aleatorio para las sesiones mediante:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copiar el valor generado en `SESSION_SECRET`, únicamente dentro del archivo `.env`.

El secreto debe mantenerse estable entre reinicios de la aplicación para que las sesiones vigentes puedan seguir siendo reconocidas.

**Importante:** el archivo `.env` contiene credenciales y secretos privados. No debe subirse al repositorio ni compartirse en capturas, exportaciones de Postman o documentación.

El archivo `.env.example` contiene valores de referencia y no incluye secretos reales.

El archivo `.gitignore` excluye `node_modules/` y `.env`, conservando `.env.example`.

En el entorno local se utiliza `NODE_ENV=development` y HTTP.

### Comprobar la conexión

Ejecutar:

```bash
node --env-file=.env scripts/comprobar-conexion.js
```

Si la conexión es correcta, se informa:

```text
Conexión con MongoDB establecida
```

## Ejecución

Iniciar la aplicación cargando las variables del archivo `.env`:

```bash
npm run start:local
```

También se puede ejecutar directamente:

```bash
node --env-file=.env src/index.js
```

Por defecto, la aplicación queda disponible en:

```text
http://localhost:3000
```

## Estructura del proyecto

```text
tp-14-salas-sesiones-mongodb/
│
├── public/
│   ├── css/
│   │   └── estilos.css
│   └── img/
│       ├── favicon.svg
│       └── salas-estudio.svg
│
├── scripts/
│   ├── comprobar-conexion.js
│   ├── crear-reservas.js
│   ├── listar-reservas.js
│   └── validar-reserva.js
│
├── src/
│   ├── config/
│   │   ├── base-datos.js
│   │   ├── entorno.js
│   │   └── sesion.js
│   │
│   ├── controladores/
│   │   ├── auth.js
│   │   └── reservas.js
│   │
│   ├── middleware/
│   │   ├── autenticacion.js
│   │   ├── cambios-reservas.js
│   │   ├── errores.js
│   │   ├── reservas.js
│   │   └── solicitudes.js
│   │
│   ├── modelos/
│   │   ├── reserva.js
│   │   └── usuario.js
│   │
│   ├── rutas/
│   │   ├── auth.js
│   │   ├── reservas-api.js
│   │   └── reservas.js
│   │
│   ├── servicios/
│   │   ├── criterios-reservas.js
│   │   ├── reservas-mongo.js
│   │   ├── reservas.js
│   │   └── usuarios.js
│   │
│   ├── app.js
│   └── index.js
│
├── views/
│   ├── auth/
│   │   ├── login.ejs
│   │   ├── registrado.ejs
│   │   └── registro.ejs
│   ├── layouts/
│   │   └── main.ejs
│   ├── partials/
│   │   ├── encabezado.ejs
│   │   └── pie.ejs
│   ├── reservas/
│   │   ├── detalle.ejs
│   │   ├── editar.ejs
│   │   ├── eliminar.ejs
│   │   ├── estado.ejs
│   │   ├── lista.ejs
│   │   └── nueva.ejs
│   ├── inicio.ejs
│   └── no-encontrado.ejs
│
├── .env.example
├── .gitignore
├── eslint.config.js
├── package-lock.json
├── package.json
└── README.md
```

La aplicación mantiene una separación por responsabilidades:

- **Configuración:** lectura y validación de variables de entorno, conexión a MongoDB y configuración de sesiones.
- **Modelos:** esquemas Mongoose para reservas y usuarios.
- **Servicios:** operaciones de persistencia, consultas, reemplazos, actualizaciones, eliminaciones, registro y autenticación de usuarios.
- **Controladores:** coordinación entre solicitudes HTTP, servicios y respuestas web o API.
- **Rutas:** definición de endpoints de reservas y autenticación.
- **Middleware:** validación de entradas, preparación de datos para las vistas, identificación y medición de solicitudes, protección de rutas y manejo de errores.
- **Vistas:** formularios de autenticación, navegación, listado, detalle, edición, cambio de estado y confirmación de eliminación.

Se conserva `reservas.js`, el servicio en memoria de versiones anteriores, como parte de la evolución del proyecto. La aplicación actual utiliza `reservas-mongo.js` para trabajar con MongoDB.

## Persistencia y modelos

La aplicación utiliza MongoDB Atlas con:

- Base de datos: `reservas_salas_u14`.
- Colección `reservas`: documentos correspondientes a las reservas.
- Colección `usuarios`: cuentas registradas.
- Colección `sesiones`: sesiones persistidas mediante `connect-mongo`.

### Modelo de reserva

Cada documento contiene los siguientes campos:

| Campo | Tipo | Regla |
|---|---|---|
| `id` | ObjectId representado como texto | Identificador generado por MongoDB |
| `estudiante` | String | Obligatorio |
| `email` | String | Obligatorio; debe contener `@` |
| `sala` | String | `Sala Norte`, `Sala Sur` o `Sala Multimedia` |
| `fecha` | String | Obligatoria |
| `turno` | String | `Mañana`, `Tarde` o `Noche` |
| `personas` | Number | Número entero entre 1 y 6 |
| `estado` | String | `pendiente` o `confirmada`; valor predeterminado `pendiente` |

El identificador se genera automáticamente mediante MongoDB y no se modifica desde los formularios.

Al crear una reserva desde la web o la API, el estado se establece inicialmente en `pendiente`.

### Modelo de usuario

El modelo `Usuario` contiene:

| Campo | Tipo | Regla |
|---|---|---|
| `email` | String | Obligatorio y único |
| `claveHash` | String | Obligatorio y oculto en consultas normales |

La contraseña no se almacena directamente. El servicio utiliza bcrypt para generar un hash antes de guardar el usuario.

El campo `claveHash` tiene configurada la opción `select: false`, por lo que no se incluye en las consultas normales.

El índice único de `email` se inicializa mediante `Usuario.init()` antes de que la aplicación comience a escuchar solicitudes.

### Registro de usuarios

El registro está disponible desde la web y desde la API.

El servicio compartido `usuarios.js`:

- Comprueba que email y contraseña sean textos.
- Elimina espacios externos y convierte el email a minúsculas.
- Comprueba el formato y la longitud del email.
- Exige una contraseña de al menos 12 caracteres.
- Comprueba que la contraseña no supere el límite de 72 bytes de bcrypt.
- Genera el hash utilizando bcrypt con un costo de 12.
- Guarda el usuario en MongoDB.
- Devuelve únicamente el identificador y el email.

Las respuestas del registro son:

| Situación | Código HTTP |
|---|---|
| Registro correcto | 201 Created |
| Datos inválidos | 400 Bad Request |
| Email duplicado | 409 Conflict |

El registro no inicia sesión automáticamente. Una vez creada la cuenta, el usuario debe ingresar mediante el formulario de login o el endpoint correspondiente.

La contraseña no vuelve a mostrarse en la confirmación del registro.

### Autenticación

El servicio `usuarios.js` también contiene la función `autenticar`.

Para comprobar las credenciales:

1. Busca el usuario mediante el email normalizado.
2. Solicita explícitamente el campo `claveHash`.
3. Utiliza `bcrypt.compare()` para comparar la contraseña ingresada con el hash almacenado.
4. Devuelve únicamente el usuario público si las credenciales coinciden.

Los errores se diferencian de la siguiente manera:

- Formato inválido: HTTP 400.
- Credenciales incorrectas: HTTP 401, con un mensaje genérico.

No se genera un hash nuevo para comparar contraseñas. La comprobación se realiza contra el hash que ya está almacenado.

## Autenticación y sesiones

### Configuración de sesiones

La configuración se encuentra en `src/config/sesion.js`.

Se utiliza:

- `express-session` para administrar las sesiones.
- `connect-mongo` para persistirlas en MongoDB.
- El cliente de MongoDB ya conectado mediante Mongoose.
- La colección `sesiones`.
- El nombre de cookie `reservas.sid`.

No se utiliza `MemoryStore` ni se abre una segunda conexión a MongoDB.

La cookie se configura con las siguientes opciones:

| Opción | Valor |
|---|---|
| Nombre | `reservas.sid` |
| `httpOnly` | `true` |
| `sameSite` | `lax` |
| `secure` | Según el entorno |
| Duración | 1 hora |
| `path` | `/` |

En desarrollo local, con `NODE_ENV=development`, se utiliza HTTP y la cookie no requiere `Secure`.

El secreto de sesión se obtiene de `SESSION_SECRET` y se valida antes de crear el middleware.

### Inicio de sesión

El inicio de sesión se realiza mediante `POST /auth/login` desde la web o `POST /api/auth/login` desde la API.

Cuando las credenciales son correctas:

1. Se comprueba el email y la contraseña.
2. Se regenera la sesión mediante `req.session.regenerate()`.
3. Se guarda el usuario público en `req.session.usuario`.
4. Se espera a que la sesión se guarde mediante `req.session.save()`.
5. Se responde únicamente después de completar el guardado.

La respuesta web redirige a `/reservas` mediante HTTP 303.

La API responde HTTP 200 con el usuario público.

### Recuperar y mostrar al usuario

El middleware `compartirUsuario` permite acceder al usuario de la sesión desde las vistas mediante `res.locals.usuario`.

En el encabezado:

- Sin sesión, aparecen los enlaces para iniciar sesión y crear una cuenta.
- Con sesión, se muestra el email del usuario y las acciones disponibles, incluido el cierre de sesión.

También se establece `Cache-Control: no-store` para evitar que las respuestas personalizadas por sesión queden almacenadas en caché.

El endpoint `GET /api/auth/sesion` permite consultar el estado de autenticación:

- HTTP 200 cuando existe una sesión, con el usuario público.
- HTTP 401 cuando no hay una sesión iniciada.

Las sesiones se conservan en MongoDB, por lo que una sesión vigente puede seguir funcionando después de reiniciar Node, siempre que se mantengan la misma base de datos y el mismo secreto.

El navegador y Postman mantienen sus propias cookies. Por eso, iniciar sesión en uno no inicia sesión automáticamente en el otro.

### Cierre de sesión

El cierre de sesión se realiza mediante solicitudes POST:

- Web: `POST /auth/salir`.
- API: `POST /api/auth/salir`.

La aplicación destruye la sesión del servidor mediante `req.session.destroy()` y elimina la cookie `reservas.sid` mediante `res.clearCookie()`.

Las respuestas son:

- Web: redirección HTTP 303 a `/auth/login`.
- API: HTTP 204 No Content, sin cuerpo.

La cuenta del usuario permanece almacenada en MongoDB y puede volver a utilizarse para iniciar sesión.

El cierre de sesión invalida la sesión correspondiente al navegador o cliente que ejecutó la operación. No elimina la cuenta ni cierra automáticamente todas las demás sesiones del usuario.

## Protección de las operaciones

La protección se implementa mediante el middleware `exigirSesion`, ubicado en `src/middleware/autenticacion.js`.

El middleware comprueba si existe un usuario asociado a la sesión.

Si existe, permite continuar con la solicitud.

Si no existe:

- Las solicitudes de la API reciben HTTP 401 con un mensaje JSON.
- Las solicitudes web reciben una redirección HTTP 303 a `/auth/login`.

La protección se aplica antes de las validaciones y de los controladores de las operaciones de escritura.

### Operaciones web protegidas

Se requiere iniciar sesión para:

- Mostrar el formulario de creación.
- Crear una reserva.
- Mostrar el formulario de edición.
- Guardar una edición.
- Mostrar el formulario de cambio de estado.
- Guardar un cambio de estado.
- Mostrar la confirmación de eliminación.
- Confirmar una eliminación.

La eliminación conserva su confirmación explícita.

### Operaciones API protegidas

Se requiere iniciar sesión para:

| Método | Ruta | Operación |
|---|---|---|
| POST | `/api/reservas` | Crear una reserva |
| PUT | `/api/reservas/:id` | Reemplazar una reserva |
| PATCH | `/api/reservas/:id` | Actualizar campos permitidos |
| DELETE | `/api/reservas/:id` | Eliminar una reserva |

La protección se ejecuta antes de los validadores y controladores.

No se reenvía automáticamente un formulario POST pendiente después de iniciar sesión. El usuario debe volver a enviar la operación.

### Consultas públicas

Las consultas continúan disponibles sin iniciar sesión:

- Listado de reservas.
- Búsqueda por estudiante.
- Filtro por sala.
- Ordenamiento.
- Paginación.
- Consulta del detalle de una reserva.
- Consultas de la API.

Ocultar los enlaces de las acciones en las vistas mejora la navegación, pero no reemplaza la protección del middleware.

En esta unidad cualquier usuario autenticado puede realizar las operaciones permitidas sobre las reservas. No se implementan permisos por propietario ni roles, ya que corresponden a una unidad posterior.

## Funcionalidades web de reservas

La interfaz mantiene las funcionalidades del TP13.

### Consultar reservas

La ruta:

```text
GET /reservas
```

permite consultar las reservas almacenadas en MongoDB.

El listado incorpora:

- **Búsqueda por estudiante:** permite buscar coincidencias parciales en el nombre.
- **Filtro por sala:** permite seleccionar una sala específica.
- **Ordenamiento:** permite ordenar por nombre del estudiante o por cantidad de personas.
- **Paginación:** permite establecer la cantidad de resultados por página y navegar entre páginas.

Los criterios se envían mediante parámetros de consulta GET.

Ejemplo:

```text
/reservas?q=Ana&sala=Sala%20Norte&orden=personas-asc&limite=2&pagina=1
```

El formulario conserva los criterios seleccionados al navegar entre páginas. También permite limpiar los filtros y volver al listado general.

Cuando no existen coincidencias, se muestra un mensaje informativo.

### Criterios de búsqueda

| Parámetro | Descripción | Valor predeterminado |
|---|---|---|
| `q` | Texto para buscar en el nombre del estudiante | Vacío |
| `sala` | Nombre exacto de la sala | Vacío |
| `orden` | Criterio de ordenamiento | `estudiante` |
| `pagina` | Número de página | `1` |
| `limite` | Cantidad de resultados por página | `2` |

Los criterios admitidos para `orden` son:

| Valor | Comportamiento |
|---|---|
| `estudiante` | Orden alfabético por estudiante, ascendente |
| `personas-asc` | Cantidad de personas, de menor a mayor |
| `personas-desc` | Cantidad de personas, de mayor a menor |

El límite admite valores enteros entre 1 y 20. La página admite valores enteros entre 1 y 1000.

La búsqueda textual no distingue entre mayúsculas y minúsculas y trata el texto ingresado de forma literal, sin interpretar caracteres especiales como expresiones regulares.

### Rutas web de reservas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/` | Página de inicio | Público |
| GET | `/estado` | Estado del servicio | Público |
| GET | `/reservas` | Listado, búsqueda, filtros, ordenamiento y paginación | Público |
| GET | `/reservas/nueva` | Mostrar formulario de creación | Autenticado |
| POST | `/reservas` | Crear una reserva | Autenticado |
| GET | `/reservas/:id` | Mostrar el detalle de una reserva | Público |
| GET | `/reservas/:id/editar` | Mostrar formulario de edición | Autenticado |
| POST | `/reservas/:id/editar` | Guardar el reemplazo completo | Autenticado |
| GET | `/reservas/:id/estado` | Mostrar formulario para modificar el estado | Autenticado |
| POST | `/reservas/:id/estado` | Actualizar el estado | Autenticado |
| GET | `/reservas/:id/eliminar` | Mostrar confirmación de eliminación | Autenticado |
| POST | `/reservas/:id/eliminar` | Confirmar y ejecutar la eliminación | Autenticado |

La edición reemplaza los siete campos de la reserva. El cambio de estado utiliza una operación parcial que modifica únicamente `estado`. La eliminación web requiere confirmación explícita.

## API REST

La API conserva las operaciones desarrolladas en los trabajos prácticos anteriores e incorpora los endpoints de autenticación.

### Endpoints de autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registrar una cuenta |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/sesion` | Consultar el estado de sesión |
| POST | `/api/auth/salir` | Cerrar sesión |

Las operaciones de registro y login utilizan cuerpos JSON.

Ejemplo de registro:

```json
{
  "email": "estudiante@example.com",
  "clave": "Clave-Ficticia-Para-Pruebas"
}
```

La API devuelve únicamente el identificador y el email del usuario. No expone la contraseña ni su hash.

### Endpoints de reservas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/reservas` | Consultar reservas mediante los criterios anteriores | Público |
| GET | `/api/reservas/consulta` | Buscar, filtrar, ordenar y paginar reservas | Público |
| GET | `/api/reservas/:id` | Obtener una reserva por identificador | Público |
| POST | `/api/reservas` | Crear una reserva | Autenticado |
| PUT | `/api/reservas/:id` | Reemplazar completamente una reserva | Autenticado |
| PATCH | `/api/reservas/:id` | Actualizar parcialmente campos permitidos | Autenticado |
| DELETE | `/api/reservas/:id` | Eliminar una reserva | Autenticado |

### Consulta de reservas

El endpoint:

```http
GET /api/reservas/consulta
```

permite buscar, filtrar, ordenar y paginar reservas mediante los mismos criterios utilizados por el listado web.

Admite los parámetros:

- `q`: búsqueda parcial por nombre del estudiante.
- `sala`: filtro exacto por sala.
- `orden`: criterio de ordenamiento.
- `pagina`: número de página.
- `limite`: cantidad de resultados por página.

Ejemplo:

```text
http://localhost:3000/api/reservas/consulta?q=Ana&sala=Sala%20Norte&orden=personas-asc&limite=2&pagina=1
```

La respuesta exitosa utiliza el siguiente formato:

```json
{
  "datos": [],
  "pagina": 1,
  "limite": 2,
  "total": 0,
  "paginas": 0
}
```

Los campos representan:

- `datos`: reservas correspondientes a la página solicitada.
- `pagina`: número de página consultada.
- `limite`: cantidad máxima de resultados por página.
- `total`: cantidad total de reservas que cumplen los criterios.
- `paginas`: cantidad total de páginas disponibles.

Cuando no existen coincidencias, `datos` es un arreglo vacío y los valores de `total` y `paginas` son cero.

La lectura y validación de criterios se centraliza en `criterios-reservas.js`. El controlador utiliza el método `buscar()` del servicio `reservas-mongo.js`, compartido con la interfaz web.

### Reemplazo completo con PUT

El endpoint:

```http
PUT /api/reservas/:id
```

permite reemplazar los siete campos de una reserva:

- `estudiante`
- `email`
- `sala`
- `fecha`
- `turno`
- `personas`
- `estado`

El identificador se obtiene de la URL y no forma parte del cuerpo editable.

La operación valida los datos y devuelve la reserva actualizada con HTTP 200.

Si el identificador es inválido, se responde con HTTP 400. Si la reserva no existe, se responde con HTTP 404.

### Actualización parcial con PATCH

El endpoint:

```http
PATCH /api/reservas/:id
```

permite modificar únicamente:

- `personas`
- `estado`

No permite modificar `estudiante`, `email`, `sala` ni `fecha`.

La solicitud debe incluir al menos uno de los campos permitidos. Los campos adicionales, los valores inválidos y los cuerpos vacíos se rechazan con HTTP 400.

La actualización conserva los campos que no se enviaron.

### Eliminación mediante DELETE

La API conserva:

```http
DELETE /api/reservas/:id
```

Si la reserva existe, se elimina y se responde con HTTP 204 No Content, sin cuerpo.

Si el identificador es válido pero la reserva no existe, se responde con HTTP 404 y un mensaje JSON.

## Validaciones y manejo de errores

La aplicación valida los datos tanto en los formularios web como en la API.

### Reservas

Reglas generales:

- Los textos obligatorios deben contener información.
- El email debe incluir `@`.
- La sala debe pertenecer a las opciones permitidas.
- El turno debe pertenecer a las opciones permitidas.
- La fecha es obligatoria.
- `personas` debe ser un número entero entre 1 y 6.
- `estado` debe ser `pendiente` o `confirmada`.
- Los identificadores deben tener formato ObjectId válido.

### Usuarios

- Email y contraseña deben ser textos.
- El email se normaliza eliminando espacios externos y convirtiéndolo a minúsculas.
- El email debe tener formato válido y no superar los 254 caracteres.
- La contraseña debe tener al menos 12 caracteres.
- La contraseña no debe superar los 72 bytes admitidos por bcrypt.
- El email no puede estar registrado previamente.

### Manejo de errores

El manejo centralizado distingue entre solicitudes web y solicitudes de API:

- Los errores de formularios web se muestran mediante vistas HTML.
- Los errores de la API se responden en formato JSON.
- Los datos inválidos se clasifican con HTTP 400.
- Las credenciales incorrectas se responden con HTTP 401.
- Las solicitudes no autenticadas a operaciones protegidas reciben HTTP 401 en la API o HTTP 303 en la web.
- Los emails duplicados durante el registro reciben HTTP 409.
- Los recursos inexistentes se responden con HTTP 404.
- Los errores internos del servidor se clasifican como HTTP 500.

## Explicación del funcionamiento de autenticación y sesiones

Esta sección describe los conceptos comprobados durante el desarrollo del trabajo práctico.

### ¿Qué se guarda en usuarios y en sesiones?

En la colección `usuarios` se guarda el email del usuario y el hash de su contraseña, generado con bcrypt. No se almacena la contraseña original.

En la colección `sesiones` se guarda la información necesaria para mantener las sesiones iniciadas y asociarlas con el usuario autenticado.

De esta manera, los datos de las cuentas y los datos de las sesiones tienen responsabilidades diferentes.

### ¿Por qué no comparamos dos hashes nuevos?

Porque bcrypt utiliza un salt (sal criptográfica) al generar cada hash. Por eso, una misma contraseña puede producir hashes diferentes.

No corresponde generar un hash nuevo y compararlo directamente con el almacenado.

Para comprobar las credenciales se utiliza `bcrypt.compare()`, que verifica la contraseña ingresada contra el hash existente.

### ¿Qué envía la cookie?

La cookie `reservas.sid` permite identificar la sesión correspondiente en el servidor.

El navegador envía esa cookie en las solicitudes posteriores y Express puede recuperar la sesión asociada.

La cookie no contiene la contraseña ni el hash de la contraseña.

### ¿Por qué registrar no inicia sesión?

Porque registrar una cuenta y autenticar a un usuario son operaciones diferentes.

El registro crea el usuario y guarda el hash de su contraseña. Para iniciar sesión es necesario comprobar posteriormente las credenciales, regenerar la sesión y guardar el usuario público en ella.

Por eso, después del registro el usuario debe ingresar mediante el formulario de login.

### ¿Qué se invalida al salir?

Al cerrar sesión se destruye la sesión correspondiente en el servidor y se elimina la cookie del cliente que realizó la operación.

La cuenta permanece guardada en la colección `usuarios`, por lo que puede utilizarse nuevamente para iniciar sesión.

El cierre de sesión no elimina la cuenta ni invalida automáticamente otras sesiones abiertas en distintos clientes.

## Pruebas realizadas

Las verificaciones funcionales se realizaron con la aplicación conectada a MongoDB Atlas, utilizando el navegador y Postman, con cuentas y reservas ficticias.

### Registro y autenticación

| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| Registro API con datos válidos | HTTP 201 | HTTP 201 y usuario público |
| Repetir registro con el mismo email | HTTP 409 | HTTP 409 |
| Login API con credenciales válidas | HTTP 200 | HTTP 200 y cookie `reservas.sid` |
| Consultar sesión después del login | HTTP 200 | HTTP 200 con id y email |
| Consultar sesión sin autenticación | HTTP 401 | HTTP 401 |
| Login con contraseña incorrecta | HTTP 401 | HTTP 401 con mensaje genérico |
| Contraseña con longitud insuficiente | HTTP 400 | HTTP 400 |
| Usuario público | No exponer clave ni hash | Solo se devolvieron id y email |

También se comprobó que el registro desde la web muestra la confirmación correspondiente y no inicia sesión automáticamente.

### Sesiones y cierre de sesión

| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| Iniciar sesión desde el navegador | Sesión reconocida y email visible | Correcto |
| Iniciar sesión desde Postman | Cookie de sesión disponible | Cookie `reservas.sid` |
| Consultar el estado de sesión | Usuario público | HTTP 200 con id y email |
| Reiniciar Node manteniendo el mismo secreto y base | Conservar una sesión vigente | La sesión continuó funcionando |
| Cerrar sesión desde Postman | HTTP 204 sin cuerpo | HTTP 204 |
| Consultar sesión después del logout | HTTP 401 | HTTP 401 |
| Cerrar sesión desde el navegador | Redirección al login | HTTP 303 |
| Volver a iniciar sesión después del logout | Permitir el ingreso | Correcto |

Se comprobó que el navegador y Postman mantienen estados de sesión independientes.

### Protección de escrituras sin sesión

Se enviaron solicitudes sin cookie de sesión para comprobar que las operaciones protegidas no se ejecutaran.

| Interfaz | Operación | Resultado esperado | Resultado observado |
|---|---|---|---|
| API | POST de reserva | HTTP 401 | HTTP 401 JSON |
| API | PUT de reserva | HTTP 401 | HTTP 401 JSON |
| API | PATCH de reserva | HTTP 401 | HTTP 401 JSON |
| API | DELETE de reserva | HTTP 401 | HTTP 401 JSON |
| Web | GET del formulario de creación | HTTP 303 al login | HTTP 303 |
| Web | GET del formulario de edición | HTTP 303 al login | HTTP 303 |
| Web | GET del formulario de estado | HTTP 303 al login | HTTP 303 |
| Web | GET de confirmación de eliminación | HTTP 303 al login | HTTP 303 |
| Web | POST de creación | HTTP 303 al login | HTTP 303 |
| Web | POST de edición | HTTP 303 al login | HTTP 303 |
| Web | POST de cambio de estado | HTTP 303 al login | HTTP 303 |
| Web | POST de eliminación | HTTP 303 al login | HTTP 303 |

Después de estos intentos se consultaron nuevamente los registros desde la web y la API.

Se comprobó que las operaciones rechazadas no modificaron ni eliminaron los datos.

### Validaciones y recursos inexistentes

| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| Crear reserva con cantidad de personas inválida y sesión válida | HTTP 400 | HTTP 400 con mensaje de validación |
| Eliminar reserva con ID válido pero inexistente y sesión válida | HTTP 404 | HTTP 404 con mensaje de recurso inexistente |

Estas pruebas permitieron comprobar que iniciar sesión no evita las validaciones del negocio ni los controles de existencia de los recursos.

### Operaciones web y API con sesión

Se comprobó el funcionamiento de las operaciones de escritura desde ambas interfaces.

| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| Crear reserva desde Postman | HTTP 201 | Reserva creada |
| Editar esa reserva desde el navegador | Redirección y datos actualizados | HTTP 303 y detalle actualizado |
| Consultar la reserva desde la API | Mostrar los cambios web | HTTP 200 con los datos actualizados |
| Cambiar estado desde el navegador | Guardar el nuevo estado | HTTP 303 y detalle actualizado |
| Consultar el estado desde la API | Mostrar el estado actualizado | HTTP 200 |
| Eliminar desde la API | HTTP 204 | HTTP 204 |
| Consultar el identificador eliminado | HTTP 404 | HTTP 404 |

También se verificaron las operaciones de edición, cambio de estado y eliminación desde la interfaz web utilizando una reserva ficticia y su confirmación correspondiente.

### Consultas públicas

Se comprobó que las consultas continúan disponibles sin iniciar sesión:

| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| GET `/reservas` sin sesión | HTTP 200 | HTTP 200 |
| GET `/api/reservas` sin sesión | HTTP 200 | HTTP 200 |
| GET `/api/reservas/consulta` sin sesión | HTTP 200 | HTTP 200 |
| Búsqueda por estudiante | Resultados según el criterio | Correcto |
| Filtro por sala | Resultados de la sala seleccionada | Correcto |
| Ordenamiento | Resultados ordenados según el criterio | Correcto |
| Paginación | Resultados y metadatos correspondientes | Correcto |
| Consulta del detalle sin sesión | HTTP 200 para una reserva existente | Correcto |

Se conservaron las funcionalidades de consulta y paginación desarrolladas en el TP13.

### Controles de calidad

Se ejecutaron los siguientes comandos:

Formatear los archivos:

```bash
npm run format
```

Comprobar formato y lint:

```bash
npm run check
```

El script `check` ejecuta:

```bash
prettier --check src scripts
eslint src scripts
```

Ambos controles finalizaron correctamente.

También se comprobó la instalación de dependencias mediante:

```bash
npm install
```

Y la auditoría de seguridad mediante:

```bash
npm audit
```

La auditoría informó:

```text
found 0 vulnerabilities
```

Se comprobó la conexión con MongoDB y el arranque de la aplicación.

## Scripts disponibles

| Comando | Función |
|---|---|
| `npm start` | Inicia `src/index.js` utilizando las variables disponibles en el entorno |
| `npm run start:local` | Inicia la aplicación cargando las variables de `.env` |
| `npm run format` | Formatea los archivos de `src` y `scripts` |
| `npm run format:check` | Comprueba el formato de `src` y `scripts` |
| `npm run lint` | Ejecuta ESLint sobre `src` y `scripts` |
| `npm run check` | Ejecuta la comprobación de formato y lint |

Scripts auxiliares:

```bash
node --env-file=.env scripts/comprobar-conexion.js
node --env-file=.env scripts/crear-reservas.js
node --env-file=.env scripts/listar-reservas.js
node --env-file=.env scripts/validar-reserva.js
```

- `comprobar-conexion.js`: establece y cierra una conexión con MongoDB para verificar su disponibilidad.
- `crear-reservas.js`: crea reservas de prueba en la base de datos.
- `listar-reservas.js`: consulta y muestra las reservas almacenadas.
- `validar-reserva.js`: valida una instancia del modelo sin guardarla en MongoDB.

## Alcance del TP14

El trabajo práctico amplía la aplicación de reservas del TP13 incorporando registro de usuarios, autenticación mediante bcrypt, sesiones persistentes en MongoDB y protección de las operaciones de escritura.

Se conservan las funcionalidades de reservas, búsqueda, filtros, ordenamiento, paginación y CRUD, tanto desde la interfaz web como desde la API REST.

Las consultas continúan siendo públicas y las operaciones de escritura requieren una sesión autenticada.

La aplicación mantiene la separación de responsabilidades entre configuración, modelos, servicios, controladores, rutas, middleware y vistas.

No se implementan roles ni permisos por propiedad de los recursos, ya que corresponden a una unidad posterior.

**Proyecto correspondiente al TP14 -- Reservas con autenticación y sesiones.**