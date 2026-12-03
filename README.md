# TP09 - Actualización y eliminación de reservas de salas

## 1. Origen del proyecto

Trabajo práctico 09 de la Unidad 9 del curso de Desarrollo Back-end con
Node.js.

El proyecto se realizó a partir de una copia funcional del TP08. Se
conserva la entrega anterior y, en esta copia, se mantienen la creación
y lectura de reservas y se incorporan el reemplazo completo, la
actualización parcial y la eliminación física.

**Nombre del proyecto:** `tp-09-salas-crud-mongodb`

## 2. Versiones utilizadas

  Tecnología              Versión
  --------------------- ---------
  Node.js                 24.19.0
  npm                     11.17.0
  Express                   5.2.1
  Mongoose                 9.11.2
  EJS                       6.0.1
  express-ejs-layouts       2.5.1
  Morgan                   1.12.1
  ESLint                  10.12.0
  @eslint/js               10.0.1
  Prettier                 3.9.10

Se conserva el uso de módulos CommonJS. Las versiones de las
dependencias se comprobaron con `npm ls --depth=0`.

## 3. MongoDB Atlas y configuración DNS

-   **Proveedor:** MongoDB Atlas, nivel Free.
-   **Base de datos:** `reservas_salas_u9`.
-   **Colección:** `reservas`.
-   **Configuración privada:** archivo `.env`.
-   **Plantilla de configuración:** `.env.example`.

La conexión se realiza mediante variables de entorno. El archivo `.env`
contiene los datos privados de conexión y no debe subirse al
repositorio.

Durante la comprobación inicial se produjo el error `querySrv ENOTFOUND`
al resolver el registro SRV de Atlas. Se verificaron los registros SRV
con `nslookup -type=SRV` y la resolución de los servidores indicados.
Luego de esa comprobación, el script de conexión informó:

``` text
Conexión con MongoDB establecida.
```

No se incluyen en este README contraseñas ni cadenas de conexión.

## 4. Comandos de comprobación e inicio

Comprobar la conexión con MongoDB:

``` powershell
node --env-file=.env scripts/comprobar-conexion.js
```

Iniciar el servidor:

``` powershell
node --env-file=.env src/index.js
```

Dirección local:

``` text
http://localhost:3000
```

El servidor inicia después de establecer la conexión con MongoDB. No se
insertan reservas automáticamente al iniciar el servidor ni al consultar
las rutas.

## 5. Capas del proyecto

-   **Modelo:** `src/modelos/reserva.js`. Define el esquema de reservas
    y las reglas del modelo.
-   **Servicio:** `src/servicios/reservas.js`. Realiza las operaciones
    asíncronas sobre MongoDB.
-   **Controladores:** `src/controladores/`. Procesan las solicitudes y
    preparan las respuestas.
-   **Middleware:** `src/middleware/`. Valida las solicitudes y gestiona
    los errores.
-   **Rutas:** `src/rutas/`. Define las rutas del sitio y de la API.
-   **Aplicación:** `src/app.js`. Configura Express, las vistas, los
    middlewares y las rutas.
-   **Inicio:** `src/index.js`. Establece la conexión con MongoDB e
    inicia el servidor.

El sitio y la API utilizan la misma base de datos y el mismo servicio
asíncrono de reservas.

## 6. Campos y reglas de validación

  -----------------------------------------------------------------------
  Campo                               Regla
  ----------------------------------- -----------------------------------
  `estudiante`                        Texto obligatorio y con `trim`.

  `email`                             Texto obligatorio, con `trim` y
                                      presencia de `@`.

  `sala`                              `Sala Norte`, `Sala Sur` o
                                      `Sala Multimedia`.

  `fecha`                             Texto obligatorio y con `trim`.

  `turno`                             `Mañana`, `Tarde` o `Noche`.

  `personas`                          Número entero entre 1 y 6.

  `estado`                            `pendiente` o `confirmada`; valor
                                      predeterminado `pendiente` al
                                      crear.
  -----------------------------------------------------------------------

Reglas aplicadas a las solicitudes:

-   **POST:** recibe los seis campos originales. El cliente no asigna
    `estado` ni `_id`; la reserva se crea con estado `pendiente`.
-   **PUT:** exige los siete campos editables, incluido `estado`. Si
    falta un campo obligatorio, responde `400`.
-   **PATCH:** admite únicamente `personas` y `estado`, y requiere que
    se envíe al menos uno de ellos. Los campos omitidos conservan su
    valor.

En PUT y PATCH se rechazan los campos desconocidos, `_id`, operadores
enviados por el cliente (por ejemplo, `$set`), cuerpos ausentes,
arreglos como cuerpo y objetos o arreglos como valor de `personas`.

`personas` admite un número o un texto numérico no vacío. Se comprueba
que el valor sea finito, entero y esté entre 1 y 6. También se rechazan
valores no permitidos para `sala`, `turno` y `estado`.

No se agregan validaciones de calendario, disponibilidad de sala,
solapamiento, cupo compartido ni unicidad.

## 7. Contratos HTTP

Base de la API:

``` text
http://localhost:3000/api/reservas
```

  -----------------------------------------------------------------------
  Método y endpoint                   Respuesta esperada
  ----------------------------------- -----------------------------------
  `GET /api/reservas`                 `200`, arreglo de reservas.

  `GET /api/reservas/:id`             `200` con la reserva o `404` si no
                                      existe.

  `POST /api/reservas`                `201`, recurso creado y encabezado
                                      `Location`; estado inicial
                                      `pendiente`.

  `PUT /api/reservas/:id`             `200`, reemplazo completo con el
                                      mismo ID.

  `PATCH /api/reservas/:id`           `200`, actualización parcial
                                      permitida con el mismo ID.

  `DELETE /api/reservas/:id`          `204` sin cuerpo si se eliminó el
                                      documento.
  -----------------------------------------------------------------------

-   Un ID mal formado responde `400` en JSON.
-   Un ID válido pero inexistente al consultar, modificar o eliminar
    responde `404` en JSON.
-   Una entrada inválida responde `400` en JSON y no modifica la
    reserva.
-   Un error inesperado responde `500` con un mensaje seguro.

Las actualizaciones utilizan `runValidators: true`, devuelven el
documento posterior a la modificación y mantienen `upsert: false`. El
servicio construye el reemplazo o el `$set` únicamente con los campos
permitidos; no envía el `req.body` completo al modelo.

`DELETE` realiza un borrado físico de un solo documento. Cambiar el
campo `estado` conserva la reserva; eliminarla la quita de la colección.
Un segundo DELETE y un GET posterior sobre el ID eliminado responden
`404`. No se implementa una ruta para vaciar la colección.

El listado simple conserva la respuesta como un arreglo, sin agregar
metadatos. Las consultas avanzadas corresponden a la Unidad 10 y no se
implementan en este TP.

## 8. Solicitudes y pruebas realizadas con Postman

Las pruebas de API se realizaron con Postman de escritorio. Para POST,
PUT y PATCH se utilizó `Body > raw > JSON` y el encabezado
`Content-Type: application/json`. Para GET y DELETE se dejó
`Body: none`.

### POST - Crear una reserva

**Solicitud:**

``` http
POST http://localhost:3000/api/reservas
```

**JSON enviado:**

``` json
{
  "estudiante": "Ana Ejemplo",
  "email": "ana@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-10-28",
  "turno": "Mañana",
  "personas": 2
}
```

**Resultado observado:** `201 Created`. Se recibió el recurso creado, su
ID y el encabezado `Location`. El estado inicial fue `pendiente`.

ID utilizado para las pruebas de actualización y persistencia:

``` text
6b1087fce2dbb9c360af631a
```

### PUT - Reemplazo completo

**Solicitud:**

``` http
PUT http://localhost:3000/api/reservas/6b1087fce2dbb9c360af631a
```

Se enviaron los siete campos editables:

``` json
{
  "estudiante": "Ana Ejemplo",
  "email": "ana@example.com",
  "sala": "Sala Sur",
  "fecha": "2026-10-29",
  "turno": "Tarde",
  "personas": 4,
  "estado": "confirmada"
}
```

**Resultado observado:** `200 OK`. Se devolvió la reserva con el mismo
ID y los siete campos enviados.

También se probó un PUT sin el campo `estado`. La respuesta fue `400` y,
al consultar nuevamente la reserva, se comprobó que conservaba los
valores anteriores.

### PATCH - Actualización parcial

**Solicitud para modificar la cantidad de personas:**

``` http
PATCH http://localhost:3000/api/reservas/6b1087fce2dbb9c360af631a
```

``` json
{
  "personas": 3
}
```

**Resultado observado:** `200 OK`. Se actualizó `personas` a `3` y se
conservaron los campos omitidos, incluido `estado`.

También se probó el cambio de estado:

``` json
{
  "estado": "pendiente"
}
```

**Resultado observado:** `200 OK`. Se actualizó el estado y se conservó
`personas: 3`.

### Pruebas de rechazos y errores

  Caso probado                      Resultado observado
  --------------------------------- -----------------------------------------
  PUT sin `estado`                  `400`; la reserva conservó sus valores.
  PATCH con cuerpo vacío `{}`       `400`.
  PATCH con un campo adicional      `400`.
  PATCH con `_id`                   `400`; la reserva no cambió.
  PATCH con operador `$set`         `400`; la reserva no cambió.
  `personas: 0`                     `400`.
  `personas: 7`                     `400`.
  `personas: 2.5`                   `400`.
  `personas: true`                  `400`.
  `personas` como arreglo           `400`.
  `personas` como objeto            `400`.
  Estado `cancelada`                `400`.
  Sala `Sala Este`                  `400`.
  Turno `Madrugada`                 `400`.
  ID mal formado (`123`)            `400`.
  GET con ID válido inexistente     `404`.
  PUT con ID válido inexistente     `404`; no creó una reserva.
  PATCH con ID válido inexistente   `404`; no creó una reserva.
  JSON mal formado                  `400` en JSON.
  PATCH sin cuerpo                  `400` en JSON.

Después de los rechazos se consultó nuevamente la reserva de Ana para
comprobar que los intentos inválidos no habían modificado sus datos.

### DELETE - Eliminación física de una reserva

Se creó una segunda reserva de prueba para realizar la eliminación sin
afectar la reserva utilizada en las pruebas de actualización.

**ID de la reserva elegida para eliminar:**

``` text
6b1096b4e2dbb9c360af631b
```

Antes de eliminarla, se comprobó mediante GET que la reserva existía y
que el listado contenía **2 reservas**.

**Solicitud:**

``` http
DELETE http://localhost:3000/api/reservas/6b1096b4e2dbb9c360af631b
```

**Resultado observado:** `204 No Content`, sin cuerpo de respuesta.
Después del DELETE, el listado contenía **1 reserva**, es decir, una
menos que antes.

Se repitió el DELETE sobre el mismo ID y se obtuvo `404`. También se
realizó un GET individual sobre ese ID y se obtuvo `404`.

Las demás reservas se conservaron.

### Lectura simple y consulta con parámetro

Se comprobó el listado:

``` http
GET http://localhost:3000/api/reservas
```

También se consultó:

``` http
GET http://localhost:3000/api/reservas?sala=Sala%20Norte
```

En esa comprobación, ambas solicitudes devolvieron las tres reservas
existentes en ese momento. No se aplicó un filtro por sala, ya que las
consultas avanzadas corresponden a la Unidad 10 y no forman parte de
este TP.

### Prueba aislada de error 500

Se probó el middleware `src/middleware/errores.js` de forma aislada
desde Node.js, utilizando una solicitud y una respuesta simuladas y un
error inesperado. Las aserciones comprobaron que se generara el estado
`500`, una respuesta JSON y que el mensaje privado del error no
apareciera en la respuesta.

**Resultado observado:**

``` text
Error interno del servidor: Error
Prueba aislada de error 500: CORRECTA
Estado HTTP: 500
Respuesta JSON:
{"error":"Ocurrió un error interno en el servidor."}
```

Esta comprobación fue una prueba aislada del middleware, no una
solicitud HTTP real a través del servidor Express.

## 9. Persistencia, reinicio y continuidad

### Persistencia de la actualización

Se actualizó la reserva:

``` text
ID: 6b1087fce2dbb9c360af631a
```

Después de finalizar la solicitud, se reinició el servidor y se consultó
nuevamente el mismo ID mediante GET.

Los valores se conservaron:

  Campo          Valor comprobado después del reinicio
  -------------- ---------------------------------------
  `estudiante`   Ana Ejemplo
  `email`        ana@example.com
  `sala`         Sala Sur
  `fecha`        2026-10-29
  `turno`        Tarde
  `personas`     3
  `estado`       pendiente

### Persistencia de la eliminación

También se reinició el servidor después de eliminar la reserva:

``` text
ID: 6b1096b4e2dbb9c360af631b
```

Después del reinicio, el GET de ese ID continuó respondiendo `404`. La
reserva eliminada siguió ausente.

### Continuidad del sitio y del formulario

Se comprobó en el navegador que continuaran funcionando el inicio, CSS,
layout, listado, detalle y formulario.

-   El formulario aceptó una reserva válida.
-   Se envió un formulario con un email inválido y se obtuvo `400`, con
    el mensaje de validación y los valores ingresados conservados.
-   Se comprobó la ruta `/estado`, que informó el servicio activo y la
    cantidad de documentos de MongoDB.

Resultado observado en una de las consultas a `/estado`:

``` json
{
  "servicio": "activo",
  "reservas": 1,
  "solicitudId": "BIB-0013"
}
```

Ese valor corresponde al momento de esa comprobación. Posteriormente se
realizaron nuevas altas desde el formulario, por lo que la cantidad
puede ser diferente en consultas posteriores.

## 10. Calidad y evidencias

Se ejecutó `npm run check`. Prettier y ESLint finalizaron correctamente, sin errores.

Las evidencias se encuentran organizadas en dos carpetas:

- `evidencias/tp08/`: capturas correspondientes al trabajo práctico anterior.
- `evidencias/tp09/`: capturas correspondientes a las pruebas de este trabajo práctico.
