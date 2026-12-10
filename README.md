<h1 align="center">📊 Gestor EOS · Core comparativo y Administración MVC</h1>

<p align="center">
  Aplicación web para <b>EOS Tech Company (INPSERCOM S.A.)</b> que compara cuánto gana y cuánto pierde la empresa<br>
  con cada marca y modelo de equipo, y administra los datos que alimentan ese análisis.<br>
  Construida con <b>Express.js</b> (backend organizado en MVC), <b>React</b> (frontend) y <b>PostgreSQL</b>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/estado-entrega_administración_MVC-brightgreen" alt="Estado: entrega de Administración MVC">
  <img src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white" alt="Node.js 20 o superior">
  <img src="https://img.shields.io/badge/Express.js-5-000000?logo=express&logoColor=white" alt="Express.js 5">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite 7">
  <img src="https://img.shields.io/badge/SASS-BEM-CC6699?logo=sass&logoColor=white" alt="SASS con BEM">
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL en Neon">
  <img src="https://img.shields.io/badge/deploy-Render-46E3B7?logo=render&logoColor=black" alt="Desplegado en Render">
</p>

<p align="center">
  🌐 <b>Aplicación publicada:</b> <a href="https://TU-APP.onrender.com">https://TU-APP.onrender.com</a> ·
  🎬 <b>Video:</b> <a href="https://www.youtube.com/watch?v=TU-VIDEO">ver en YouTube / Loom</a>
</p>

---

## Índice

- [Descripción](#descripción)
- [Objetivo](#objetivo)
- [Estado del proyecto](#estado-del-proyecto)
- [Funcionalidades](#funcionalidades)
- [Capturas de pantalla](#capturas-de-pantalla)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Requisitos previos](#requisitos-previos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Variables de entorno](#variables-de-entorno)
- [Base de datos](#base-de-datos)
- [Datos precargados del Excel](#datos-precargados-del-excel)
- [Usuario de prueba](#usuario-de-prueba)
- [Cómo funciona el Login](#cómo-funciona-el-login)
- [Rutas protegidas](#rutas-protegidas)
- [Cómo funciona el CRUD (Administración)](#cómo-funciona-el-crud-administración)
- [Validación de datos sensibles en el backend](#validación-de-datos-sensibles-en-el-backend)
- [Listas desplegables en cascada](#listas-desplegables-en-cascada)
- [Cómo funciona el Core](#cómo-funciona-el-core)
- [Endpoints de la API](#endpoints-de-la-api)
- [Arquitectura MVC](#arquitectura-mvc)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Despliegue](#despliegue)
- [Nota de seguridad](#nota-de-seguridad)
- [Video demostrativo](#video-demostrativo)
- [Autor](#autor)
- [Información adicional](#información-adicional)

---

## Descripción

**EOS Tech Company** compra equipos tecnológicos (laptops, desktops, tablets, impresoras), los **renta a otras empresas por unos 36 meses** y al final los **vende como usados**. Hasta ahora toda la información vivía en un Excel con macros de 53 hojas, que no permitía responder rápido preguntas básicas del negocio.

Este proyecto reemplaza ese Excel por una base de datos y una aplicación web con dos partes:

1. **Core (análisis comparativo):** compara marcas y modelos en ingresos, pérdidas y riesgo. Responde, por ejemplo: *¿HP o Lenovo deja más ganancia? ¿Cuánto paga EOS por lo que la garantía no cubre? ¿Qué equipos vencen y cuándo? ¿Qué modelo conviene dejar de comprar?*
2. **Administración MVC:** pantallas para crear, ver, editar y eliminar los datos que alimentan al core (empresas, equipos, modelos, incidentes, ventas, coberturas de garantía...), con **validación de datos sensibles en el servidor** y **listas desplegables en cascada**.

El **backend** está hecho con **Express.js** y organizado con el patrón **MVC**. El **frontend** está hecho con **React** y se comunica con el backend mediante peticiones HTTP en formato JSON. Los datos están en **PostgreSQL** (Neon) y vienen del Excel real de la empresa.

## Objetivo

Desarrollar la **administración MVC** del core propuesto y aprobado, cumpliendo los requisitos de la entrega:

- ✅ **Al menos una validación en el backend de un dato sensible** antes de grabarlo en la base de datos: el **RUC** de la empresa cliente y la **cédula / RUC** del comprador.
- ✅ **Cuando un dato hace referencia a otra tabla, no se escribe a mano:** se elige en una **lista desplegable**, y las listas dependientes se cargan **en cascada** (Tipo → Marca → Modelo).
- ✅ **Código versionado en Git** con un README completo y **aplicación desplegada**.

Proyecto académico de la materia **Ingeniería Web (ISWZ3101)**, Universidad de Las Américas (UDLA), NRC 5492.

## Estado del proyecto

✅ **Entrega de Administración MVC terminada.** El core y la administración funcionan localmente y en Render, con los datos reales del Excel cargados en PostgreSQL.

## Funcionalidades

**Core**

- 📈 **Comparativa** lado a lado (marca vs marca o modelo vs modelo) con unos 20 indicadores: la mejor celda en verde y la peor en rojo, y columna de diferencia.
- ⚖️ Valores **absolutos y por cada 100 equipos** (Lenovo tiene 5 veces más equipos que HP; comparar en bruto engañaría).
- 📅 **Vencimientos:** matriz **marca × mes** de los equipos que cumplen 36 meses en los próximos 12 meses, con el ingreso mensual en riesgo.
- 💸 **Pérdidas:** matriz **pieza × marca** (qué cubrió la garantía y qué pagó EOS), robos por marca y **año contra año** con variación %.
- 🏆 **Ranking de modelos** por ganancia, con nivel de **riesgo** (alto/medio/bajo), **meses para recuperar** la inversión y **Pareto** de pérdidas.
- 🔎 **Drill-down:** cada número es un enlace a la lista de registros que lo forman, y de ahí a la ficha del equipo.
- 🗓️ **Fecha de corte** configurable: con `16/10/2026` se reproducen los valores del análisis del Excel.

**Administración**

- 🔐 **Login** con correo y contraseña (contraseña cifrada con **bcrypt**, sesión con **JWT**).
- 🗂️ **CRUD de 9 tablas:** empresas, marcas, tipos de equipo, modelos, piezas, coberturas, equipos, incidentes y ventas.
- 🔍 Búsqueda, filtros por URL y paginación en todos los listados.
- 🚨 **Validación en el servidor** del RUC (módulo 10/11 del SRI) y de la cédula (módulo 10).
- 🔗 **Listas desplegables en cascada**, nunca un campo para escribir una clave foránea.
- 🧮 Valores **calculados por el servidor** (vencimiento a 36 meses y pérdida de cada incidente): lo que mande el navegador se ignora.
- ♻️ **Acciones del negocio:** renovar un equipo, venderlo, darlo de baja (sin borrar su historial).
- 💬 Errores mostrados **debajo de cada campo** y mensajes de éxito o error.
- 📱 Diseño **responsive** con SASS, BEM, Grid, Flexbox y media queries.

## Capturas de pantalla

| Login | Inicio (resumen) |
|---|---|
| ![Pantalla de inicio de sesión del Gestor EOS](docs/capturas/login.png) | ![Tarjetas con los indicadores principales del negocio](docs/capturas/inicio.png) |

| Comparativa HP vs Lenovo | Vencimientos marca × mes |
|---|---|
| ![Tabla comparativa con celdas verdes y rojas](docs/capturas/comparativa.png) | ![Matriz de vencimientos con mapa de calor](docs/capturas/vencimientos.png) |

| Formulario con cascada Tipo → Marca → Modelo | RUC rechazado por el servidor |
|---|---|
| ![Formulario de equipo con listas desplegables en cascada](docs/capturas/cascada.png) | ![Mensaje de error del servidor debajo del campo RUC](docs/capturas/validacion-ruc.png) |

## Tecnologías utilizadas

### Backend

| Tecnología | Uso |
|---|---|
| [Node.js](https://nodejs.org/) (LTS) | Entorno para ejecutar JavaScript en el servidor |
| [Express.js 5](https://expressjs.com/) | Framework del servidor y de las rutas |
| [pg](https://www.npmjs.com/package/pg) | Conexión con PostgreSQL (SQL puro, con parámetros) |
| [bcryptjs](https://www.npmjs.com/package/bcryptjs) | Cifrado de contraseñas |
| [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) | Token de sesión (JWT) |
| [cors](https://www.npmjs.com/package/cors) | Permite las peticiones del frontend |
| [dotenv](https://www.npmjs.com/package/dotenv) | Lectura de variables de entorno desde `.env` |

### Frontend

| Tecnología | Uso |
|---|---|
| [React 19](https://react.dev/) | Construcción de la interfaz con componentes |
| [Vite 7](https://vite.dev/) | Crear y ejecutar el proyecto React (incluye el proxy hacia Express) |
| [React Router](https://reactrouter.com/) (`react-router-dom`) | Navegación entre pantallas y rutas protegidas |
| [Axios](https://axios-http.com/) | Peticiones HTTP al backend (agrega el token a cada petición) |
| [SASS](https://sass-lang.com/) | Estilos con variables, mixins y anidación; nombres **BEM**; **Grid**, **Flexbox** y **media queries** |

### Base de datos y despliegue

| Tecnología | Uso |
|---|---|
| [PostgreSQL](https://www.postgresql.org/) | Base de datos relacional (tablas, vistas, función del core) |
| [Neon](https://neon.com/) | PostgreSQL gratuito en la nube, usado desde la PC y desde Render |
| [Render](https://render.com/) | Publicación de la aplicación (un solo Web Service) |

## Requisitos previos

- [Node.js](https://nodejs.org/) versión **LTS** (20 o superior).
- [Git](https://git-scm.com/) (para clonar el repositorio).
- Una base de datos **PostgreSQL**: una cuenta gratuita en [Neon](https://neon.com/) o PostgreSQL instalado en la PC.
- Un navegador web (Chrome, Edge, Firefox…).

## Instalación y ejecución

> Los comandos están pensados para la terminal **CMD** de Windows, desde la carpeta principal del proyecto.

### 1. Clonar el repositorio

```bash
git clone https://github.com/16adrian/gestor-eos.git
cd gestor-eos
```

### 2. Instalar las dependencias

Un solo comando instala el backend y el frontend (el proyecto usa *npm workspaces*):

```bash
npm install
```

### 3. Configurar las variables de entorno

```bash
copy server\.env.example server\.env
```

Abre `server/.env` y pega en `DATABASE_URL` la cadena de conexión de tu base de datos (en Neon: **Connect** → copiar). Cambia `JWT_SECRET` por una frase secreta. Puedes generar una con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Crear la base de datos con los datos del Excel

```bash
npm run seed
```

Debe aparecer:

```text
Listo: { equipos: 1658, activos: 1459, ventas: 156, garantias: 31, robos: 46, modelos: 75, empresas: 22 }
Entra con: admin@eos.com / Admin123*
```

### 5. Encender el proyecto

```bash
npm run dev
```

Se encienden el backend (`[api]`, puerto 4000) y el frontend (`[web]`, puerto 5173) en la misma terminal.

### 6. Abrir la aplicación

Entra en el navegador a: **http://localhost:5173**

### Scripts disponibles

| Comando (desde la carpeta principal) | Qué hace |
|---|---|
| `npm run dev` | Enciende backend y frontend, y los reinicia al guardar cambios |
| `npm run seed` | **Borra** y vuelve a crear las tablas con los datos del Excel |
| `npm run build` | Compila el frontend para producción (`client/dist`) |
| `npm start` | Enciende el servidor (API + frontend compilado). Es el que usa Render |

## Variables de entorno

El archivo `server/.env` **no se sube a GitHub** porque contiene información secreta. En su lugar se incluye la plantilla `server/.env.example`.

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Cadena de conexión de PostgreSQL | `postgresql://usuario:clave@servidor/neondb?sslmode=require` |
| `JWT_SECRET` | Frase secreta para firmar los tokens de sesión | Una cadena larga y aleatoria |
| `ADMIN_EMAIL` | Correo del administrador que crea el seed | `admin@eos.com` |
| `ADMIN_PASSWORD` | Contraseña de ese administrador | `Admin123*` |
| `PORT` | Puerto del servidor Express | `4000` |

## Base de datos

Se usa **PostgreSQL**. Todo el modelo está en un solo archivo: `server/db/schema.sql` (10 tablas, 5 vistas y la función `fn_equipos` del core). La base se crea con `npm run seed`.

### Diagrama entidad-relación

```mermaid
erDiagram
  MARCAS ||--o{ MODELOS : tiene
  TIPOS_EQUIPO ||--o{ MODELOS : clasifica
  MARCAS ||--o{ COBERTURAS : define
  PIEZAS ||--o{ COBERTURAS : "cubre o no"
  MODELOS ||--o{ EQUIPOS : "es de"
  EMPRESAS ||--o{ EQUIPOS : renta
  EQUIPOS ||--o{ INCIDENTES : sufre
  PIEZAS ||--o{ INCIDENTES : "pieza dañada"
  EQUIPOS ||--o| VENTAS : "se vende"
  EMPRESAS ||--o{ VENTAS : registra
```

### Tablas principales

**Tabla `empresas`**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL, clave primaria | Identificador |
| `nombre` | VARCHAR(120), obligatorio, único | Nombre de la empresa cliente |
| `ruc` | CHAR(13), único, `CHECK` 13 dígitos | **Dato sensible**, validado en el backend |
| `activa` | BOOLEAN | Si la empresa sigue siendo cliente |

**Tabla `modelos`**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL, clave primaria | Identificador |
| `marca_id` | INT, clave foránea → `marcas` | Marca del modelo |
| `tipo_id` | INT, clave foránea → `tipos_equipo` | Laptop, Desktop, Tablet... |
| `nombre` | VARCHAR(120), único por marca | Nombre del modelo |
| `costo_compra` | NUMERIC, `CHECK > 0` | Cuánto le costó a EOS |
| `costo_estimado` | BOOLEAN | Si el costo es estimado (la empresa aún no da el real) |

**Tabla `equipos`**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL, clave primaria | Identificador |
| `serie` | VARCHAR(30), obligatorio, **único** | Número de serie del equipo |
| `modelo_id` | INT, clave foránea → `modelos` | Modelo |
| `empresa_id` | INT, clave foránea → `empresas` | Empresa que lo renta |
| `tarifa_mensual` | NUMERIC, `CHECK > 0` | Lo que paga la empresa cada mes |
| `fecha_entrega` | DATE | Inicio de la renta |
| `fecha_vencimiento` | DATE, **calculada por PostgreSQL** | `fecha_entrega + 36 meses` (columna generada) |
| `estado` | VARCHAR, `CHECK` | `activo`, `vendido`, `robado` o `baja` |

**Tabla `incidentes`**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL, clave primaria | Identificador |
| `equipo_id` | INT, clave foránea → `equipos` | Equipo afectado |
| `pieza_id` | INT, clave foránea → `piezas` | Pieza dañada (obligatoria en garantías) |
| `tipo` | VARCHAR, `CHECK` | `garantia` o `robo` |
| `cubierto`, `costo_eos`, `perdida_neta` | BOOLEAN / NUMERIC, **calculados por el servidor** | Si la marca cubrió la pieza y cuánto perdió EOS |
| `recuperado` | NUMERIC | Deducible cobrado al cliente (robos) |

**Tabla `ventas`**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL, clave primaria | Identificador |
| `equipo_id` | INT, clave foránea, **único** | Un equipo se vende una sola vez |
| `comprador` | VARCHAR, obligatorio | Nombre del comprador |
| `identificacion` | VARCHAR(13) | **Dato sensible:** cédula o RUC, validado en el backend |
| `precio` | NUMERIC, `CHECK > 0` | Precio de venta |

Las demás tablas son catálogos: `marcas`, `tipos_equipo`, `piezas`, `coberturas` (qué pieza cubre cada marca y su costo) y `usuarios` (login).

### Reiniciar la base de datos

Ejecuta `npm run seed` desde la carpeta principal. Borra todo y lo vuelve a crear con los datos del Excel.

## Datos precargados del Excel

`npm run seed` carga los datos reales del Excel de la empresa (convertidos a `server/db/datos-excel.json` con `herramientas/excel_a_json.py`, sin nombres de personas):

| Dato | Cantidad |
|---|---|
| Equipos | 1.658 (1.459 activos, 155 vendidos, 44 robados) |
| Ventas | 156 ($13.370) |
| Incidentes | 31 registros de garantía (29 casos) y 46 robos |
| Modelos / Empresas | 75 / 22 |

Las restricciones de la base de datos **detectaron problemas reales del Excel**: 4 series repetidas, 25 equipos vendidos que seguían como activos, 1 equipo vendido dos veces y 6 marcas mal escritas o equivocadas. El seed los corrige y los informa.

## Usuario de prueba

| Correo | Contraseña |
|---|---|
| `admin@eos.com` | `Admin123*` |

En la base de datos, la contraseña queda guardada como un **hash bcrypt** (empieza con `$2`), nunca en texto.

## Cómo funciona el Login

1. El usuario escribe su correo y contraseña en la página `/login` y presiona **Entrar**.
2. React envía `POST /api/auth/login` con los datos en formato JSON.
3. El proxy de Vite reenvía la petición a Express (puerto 4000). En Render, el mismo servidor la recibe.
4. `authController` valida que los campos no estén vacíos y busca el usuario en la tabla `usuarios`.
5. `bcrypt.compare` compara la contraseña escrita con el hash guardado.
6. Si coinciden, el servidor firma un **token JWT** con `JWT_SECRET` (dura 8 horas) y lo devuelve.
7. React guarda el token en `localStorage` y, en cada petición, `api/cliente.js` lo envía en el encabezado `Authorization: Bearer <token>`.
8. Si los datos son incorrectos, el backend responde `401` con *"Correo o contraseña incorrectos"* (sin decir cuál de los dos falló).

**Cerrar sesión:** el botón **Salir** borra el token del navegador y lleva al Login.

## Rutas protegidas

La protección se implementa en **dos niveles**:

| Nivel | Archivo | Qué hace |
|---|---|---|
| Frontend | `client/src/App.jsx` (componente `Protegida`) | Si no hay token, redirige a `/login` |
| Frontend | `client/src/api/cliente.js` | Si el servidor responde `401`, borra la sesión y vuelve al Login |
| Backend | `server/src/middlewares/auth.js` (`requiereLogin`) | Si la petición no trae un token válido, responde `401` y no entrega datos |

La protección del frontend mejora la experiencia; **la seguridad real está en el backend**, que no entrega información sin un token válido.

**Rutas del frontend:**

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Pública |
| `/` | Resumen del negocio | 🔒 Protegida |
| `/core/comparativa` | Comparativa | 🔒 Protegida |
| `/core/vencimientos` | Equipos por vencer | 🔒 Protegida |
| `/core/perdidas` | Incidentes y pérdidas | 🔒 Protegida |
| `/core/ranking` | Ranking de modelos | 🔒 Protegida |
| `/equipos/:id` | Ficha de un equipo | 🔒 Protegida |
| `/admin/:tabla` | Administración (CRUD) de cada tabla | 🔒 Protegida |

**¿Por qué una URL copiada deja de funcionar después de cerrar sesión?** Porque la URL no da acceso por sí misma. Al salir se borra el token; al pegar la URL, `Protegida` no encuentra token y manda al Login. Y aunque alguien llamara al API directamente, el backend responde `401` sin token válido.

## Cómo funciona el CRUD (Administración)

Una sola pantalla (`client/src/pages/Admin.jsx`) y un solo controlador (`server/src/controllers/crudController.js`) sirven a las **9 tablas**. Cada tabla se describe una vez en `client/src/config/recursos.js` (columnas y campos del formulario) y en `server/src/models/index.js` (columnas, búsqueda y filtros). Así se evita repetir código (**principio DRY**).

| Operación | En la aplicación | Petición al backend |
|---|---|---|
| **Create** | Botón **+ Nuevo** → formulario → **Guardar** | `POST /api/{tabla}` |
| **Read** | Listado con búsqueda, filtros y paginación | `GET /api/{tabla}?q=&pagina=` |
| **Update** | Botón **Editar** → formulario con los datos → **Guardar** | `PUT /api/{tabla}/:id` |
| **Delete** | Botón **Eliminar** (en equipos: **Dar de baja**) → confirmación | `DELETE /api/{tabla}/:id` |

`{tabla}` = `empresas`, `marcas`, `tipos-equipo`, `modelos`, `piezas`, `coberturas`, `equipos`, `incidentes`, `ventas`.

- **Equipos:** eliminar es una **baja lógica** (`estado = 'baja'`); el historial se conserva para el core.
- **Catálogos en uso** (por ejemplo, una marca con modelos): la clave foránea de PostgreSQL impide borrarlos y la app muestra *"No se puede eliminar: otros registros lo usan"*.
- **Ventas:** al vender, el equipo pasa a `vendido`; al anular la venta, vuelve a `activo`.

## Validación de datos sensibles en el backend

Los datos sensibles se validan **en el servidor, antes de grabar**, así que no se pueden saltar desactivando el JavaScript del navegador ni llamando al API con Postman.

| Dato | Dónde se valida | Reglas |
|---|---|---|
| **RUC** de la empresa | `server/src/utils/validaciones.js` → `validarRuc` | 13 dígitos, provincia 01–24 o 30, tercer dígito (0–5 natural, 6 pública, 9 sociedad), **dígito verificador módulo 10 u 11** del SRI, establecimiento distinto de 000 |
| **Cédula o RUC** del comprador | `validarIdentificacion` → `validarCedula` | 10 dígitos, provincia, tercer dígito menor a 6, **dígito verificador módulo 10** |
| Serie del equipo | `validarSerie` + `UNIQUE` en la BD | 5 a 30 letras o números, sin repetirse |
| Otras reglas | `server/src/services/reglas.js` | Tarifa entre $0,01 y $1.000, fechas no futuras, el modelo debe ser de la marca elegida, costo mínimo ≤ máximo |

**Doble red de validación:** si algo pasara el backend, PostgreSQL también lo rechaza con sus restricciones (`UNIQUE`, `FOREIGN KEY`, `CHECK`). Los errores se devuelven así y se muestran debajo de cada campo:

```json
{ "mensaje": "Revisa los campos marcados", "campos": { "ruc": "Dígito verificador del RUC de sociedad incorrecto" } }
```

**Cómo probarlo:**

1. En **Empresas → + Nuevo**, escribe el RUC `1790016918001`, marca la casilla **"Quitar validación del navegador"** y guarda: el servidor lo rechaza.
2. O presiona **F12**, borra el atributo `required`/`pattern` del campo y guarda: el servidor lo rechaza igual.
3. O importa `docs/Gestor-EOS.postman_collection.json` en Postman y ejecuta *"Empresa con RUC INVÁLIDO"*: responde `400`.

## Listas desplegables en cascada

Ninguna clave foránea se escribe a mano: siempre se elige en una lista, y las listas dependientes se cargan según lo elegido antes (como país → provincia → ciudad).

| Formulario | Cascada |
|---|---|
| Equipo | **Tipo de equipo → Marca** (solo marcas con modelos de ese tipo) **→ Modelo** (solo de esa marca y tipo) + Empresa |
| Incidente | **Marca → Modelo → Equipo** (series de ese modelo) → Pieza, con el aviso *"HP NO cubre Teclado"* |
| Venta | **Empresa → Equipo** (solo equipos activos de esa empresa) |
| Modelo / Cobertura | Marca y Tipo / Marca y Pieza en listas desplegables |

**Cómo funciona:** `client/src/components/CampoSelect.jsx` espera a que se elija el campo del que depende y pide solo las opciones filtradas (`GET /api/modelos/opciones?tipo_id=1&marca_id=6`). Si cambias un campo, `Formulario.jsx` vacía los que dependen de él. Además, el **servidor vuelve a comprobar** que el modelo pertenezca a la marca y tipo elegidos.

## Cómo funciona el Core

Todo el análisis parte de la función de PostgreSQL `fn_equipos(corte)`, que calcula para cada equipo su resultado económico a una fecha de corte:

```text
fecha_vencimiento = fecha_entrega + 36 meses
ingreso_renta     = tarifa mensual × meses rentados (hasta la venta, el robo o la fecha de corte)
ganancia_neta     = ingreso_renta + precio_venta − costo_compra − pérdidas
pérdida garantía  = costo de la pieza si la marca NO la cubre (promedio del rango), 0 si la cubre
pérdida robo      = costo de reposición − deducible cobrado
tasa por 100      = incidentes ÷ equipos activos × 100
```

| Pantalla | Qué responde | Técnica SQL |
|---|---|---|
| Comparativa | ¿Cuánto gana y pierde EOS con cada marca o modelo? | CTE, `COUNT(*) FILTER`, tasas por 100 |
| Vencimientos | ¿Qué equipos cumplen 36 meses y cuándo? | `generate_series` (12 meses) |
| Pérdidas | ¿Cuánto cuesta lo que la garantía no cubre? | `GROUP BY` pieza × marca, `LAG()` año contra año |
| Ranking | ¿Qué modelos son más rentables y más riesgosos? | `RANK()`, `SUM() OVER` (Pareto) |

**Resultados con los datos reales** (corte 16/10/2026): pérdida por garantías no cubiertas **HP $140** (rango $120–160) y **Lenovo $270** ($220–320); robos por cada 100 equipos **HP 7,5 · Lenovo 2,3 · Chuwi 4,3**; **55 equipos vencen en septiembre de 2027**.

## Endpoints de la API

| Método | Ruta | Descripción | ¿Requiere sesión? |
|---|---|---|---|
| `GET` | `/api/salud` | Comprueba que el backend funciona | No |
| `POST` | `/api/auth/login` | Inicia sesión y devuelve el token | No |
| `GET` | `/api/core/resumen?corte=` | Indicadores generales | 🔒 Sí |
| `GET` | `/api/core/comparar?dimension=marca\|modelo&ids=&corte=` | Comparativa lado a lado | 🔒 Sí |
| `GET` | `/api/core/vencimientos?corte=` | Matriz marca × mes | 🔒 Sí |
| `GET` | `/api/core/perdidas` | Pérdidas pieza × marca y robos | 🔒 Sí |
| `GET` | `/api/core/anual` | Año contra año | 🔒 Sí |
| `GET` | `/api/core/ranking?corte=` | Ranking de modelos | 🔒 Sí |
| `GET` | `/api/core/equipos/:id` | Ficha económica de un equipo | 🔒 Sí |
| `GET` | `/api/{tabla}` | Lista con búsqueda, filtros y paginación | 🔒 Sí |
| `GET` | `/api/{tabla}/opciones` | Opciones para listas desplegables (cascada) | 🔒 Sí |
| `GET` | `/api/{tabla}/:id` | Obtiene un registro | 🔒 Sí |
| `POST` | `/api/{tabla}` | Crea un registro | 🔒 Sí |
| `PUT` | `/api/{tabla}/:id` | Actualiza un registro | 🔒 Sí |
| `DELETE` | `/api/{tabla}/:id` | Elimina (o da de baja) un registro | 🔒 Sí |
| `POST` | `/api/equipos/:id/renovar` | Renueva un equipo 36 meses más | 🔒 Sí |
| `GET` | `/api/coberturas/consulta?marca_id=&pieza_id=` | ¿La marca cubre esa pieza? | 🔒 Sí |

**Códigos de respuesta usados:** `200` (correcto), `201` (creado), `400` (datos inválidos), `401` (no autenticado), `404` (no encontrado), `409` (dato repetido o en uso), `500` (error del servidor).

## Arquitectura MVC

```text
React (View)
   ↓  petición HTTP (JSON + token)
Express → Route → Middleware (requiereLogin) → Controller → Service (reglas) → Model → PostgreSQL
   ↑                                                                                   │
   └──────────────────────────────── respuesta JSON ───────────────────────────────────┘
```

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| **Model** | `server/db/schema.sql` y `server/src/models/` | Tablas, reglas de la BD y el único lugar con SQL |
| **View** | `client/` (React) | Lo que ve el usuario. Express solo responde datos en JSON |
| **Controller** | `server/src/controllers/` | Recibe la petición, usa las reglas y el Model, arma la respuesta |
| **Service** | `server/src/services/` | Reglas de negocio: validaciones y cálculo de pérdidas |
| **Route** | `server/src/routes/` | Asocia cada URL y método HTTP con una función del Controller |
| **Middleware** | `server/src/middlewares/` | Revisa el token antes del Controller y da formato a los errores |

## Estructura del proyecto

```text
gestor-eos/
├── server/                           # BACKEND (Express)
│   ├── db/
│   │   ├── schema.sql                # Tablas, restricciones, vistas y fn_equipos (core)
│   │   ├── seed.js                   # Crea la base y carga los datos del Excel
│   │   └── datos-excel.json          # Datos extraídos del Excel
│   ├── src/
│   │   ├── config/db.js              # Conexión con PostgreSQL
│   │   ├── controllers/
│   │   │   ├── authController.js     # Login
│   │   │   ├── crudController.js     # CRUD de las 9 tablas
│   │   │   └── coreController.js     # Comparativas, renovar, cobertura
│   │   ├── middlewares/
│   │   │   ├── auth.js               # Protege las rutas (exige token)
│   │   │   └── errores.js            # Formato único de errores (incluye los de PostgreSQL)
│   │   ├── models/
│   │   │   ├── Modelo.js             # CRUD genérico (SQL)
│   │   │   ├── index.js              # Descripción de las 9 tablas
│   │   │   └── coreModel.js          # SQL analítico del core
│   │   ├── routes/index.js           # Todas las URLs del API
│   │   ├── services/
│   │   │   ├── reglas.js             # Validaciones y reglas de negocio
│   │   │   └── perdidas.js           # Cálculo de la pérdida de un incidente
│   │   ├── utils/
│   │   │   ├── validaciones.js       # RUC y cédula (módulo 10/11)
│   │   │   └── ErrorApp.js           # Error con código HTTP y motivo por campo
│   │   ├── app.js                    # Configura Express
│   │   └── index.js                  # Enciende el servidor
│   ├── .env.example                  # Plantilla de variables de entorno
│   └── package.json
├── client/                           # FRONTEND (React)
│   ├── src/
│   │   ├── api/cliente.js            # Peticiones HTTP al backend (con token)
│   │   ├── components/               # Layout, Formulario, CampoSelect (cascada), Tarjeta, Encabezado
│   │   ├── config/
│   │   │   ├── recursos.js           # Columnas y campos de cada tabla del admin
│   │   │   └── indicadores.js        # Indicadores de la Comparativa
│   │   ├── pages/                    # Login, Inicio, Comparativa, Vencimientos, Perdidas, Ranking, FichaEquipo, Admin
│   │   ├── styles/                   # SASS: _variables, _base, _layout, _componentes, main
│   │   ├── utils/                    # formato.js, useDatos.js
│   │   ├── App.jsx                   # Mapa de rutas
│   │   └── main.jsx                  # Punto de arranque de React
│   ├── index.html
│   ├── vite.config.js                # Proxy /api → http://localhost:4000
│   └── package.json
├── docs/
│   ├── Gestor-EOS.postman_collection.json   # Pruebas de validación con Postman
│   └── capturas/                     # Capturas de pantalla del README
├── herramientas/excel_a_json.py      # Convierte el Excel en datos-excel.json
├── package.json                      # Workspaces y scripts (dev, seed, build, start)
├── .gitignore
└── README.md
```

## Despliegue

| Parte | Servicio | Configuración |
|---|---|---|
| Base de datos | **Neon** (PostgreSQL gratuito, no vence) | La misma base se usa desde la PC y desde Render |
| Aplicación | **Render** (Web Service gratuito) | Build: `npm install --include=dev && npm run build` · Start: `npm start` |
| Variables en Render | Panel **Environment** | `DATABASE_URL` y `JWT_SECRET` |

En Render, un **solo servidor** entrega el API (`/api/...`) y la página de React ya compilada (`client/dist`). Cada `git push` a la rama `main` vuelve a publicar la aplicación automáticamente.

> En el plan gratuito, si nadie entra en 15 minutos el servidor se duerme y la primera visita tarda unos 50 segundos.

## Nota de seguridad

- Las contraseñas se guardan con **bcrypt**, un algoritmo pensado para contraseñas: es lento a propósito y usa una "sal" distinta para cada usuario. Nunca se guardan en texto ni con algoritmos rápidos como MD5.
- Todas las consultas usan **parámetros** (`$1, $2...`): el texto del usuario nunca se pega dentro del SQL, lo que evita la **inyección SQL**. Las columnas, filtros y dimensiones que se pueden usar están en **listas blancas**.
- Los datos sensibles (RUC, cédula) se validan en el **servidor**, y PostgreSQL agrega una segunda red con sus restricciones.
- Los secretos (`DATABASE_URL`, `JWT_SECRET`) viven en variables de entorno y **no se suben a GitHub**.
- El token se guarda en `localStorage` por simplicidad. En un sistema en producción conviene usar una cookie `httpOnly` y roles de usuario (planificados para una siguiente entrega).

## Video demostrativo

Video explicando la administración que alimenta al core:

[![Ver el video](https://img.youtube.com/vi/TU-VIDEO/hqdefault.jpg)](https://www.youtube.com/watch?v=TU-VIDEO)

▶️ **Enlace:** https://www.youtube.com/watch?v=TU-VIDEO

## Autor

| [<img src="https://github.com/16adrian.png" width="100" alt="Foto de perfil de Adrián Morales Quilumba en GitHub"><br><sub>Adrián Morales Quilumba</sub>](https://github.com/16adrian) |
|:---:|

## Información adicional

- Proyecto académico de la materia **Ingeniería Web (ISWZ3101)**, UDLA · Docente: Juan José León · NRC 5492.
- Los datos provienen de una copia del Excel de EOS Tech Company. Los costos de compra de los modelos son **estimados** (marcados así en la tabla `modelos`) hasta que la empresa entregue los reales.
- No se suben a GitHub: `node_modules/`, `.env`, el Excel original ni `client/dist` (ver `.gitignore`).
- Siguientes entregas: roles de usuario, movimientos de equipos, pre-factura mensual, reportes por empresa y pruebas automatizadas.
