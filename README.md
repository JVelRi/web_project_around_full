# Around The U.S. — Full Stack

Aplicación web full stack del sprint **«Alrededor de los EE.UU.» de TripleTen**. Permite registrarse, iniciar sesión y explorar una galería de lugares mediante tarjetas con imágenes y títulos. Cada usuario puede personalizar su perfil, agregar lugares, dar «me gusta» y eliminar sus propias tarjetas. La autenticación es propia (JWT) y las tarjetas tienen dueño.

El repositorio reúne las dos mitades del proyecto:

- **`client/`**: aplicación en React + TypeScript (Vite).
- **`server/`**: API REST en Express + TypeScript con MongoDB (Mongoose).

## Despliegue

Ambos proyectos están desplegados en Vercel:

- **Frontend:** https://web-project-around-full-h3nk.vercel.app/
- **Backend (API):** https://web-project-around-full-puce.vercel.app/

Para comprobar que la API responde: `GET https://web-project-around-full-puce.vercel.app/health`

## Funcionalidades

### Autenticación

- **Registro** de usuarios con correo y contraseña (mínimo 8 caracteres). `InfoTooltip` informa del resultado y, si fue correcto, redirige a `/signin`.
- **Inicio de sesión:** si falla, `InfoTooltip` informa del error; si es correcto, el usuario llega a `/` y el token se guarda en `localStorage`.
- **Restauración de la sesión:** al recargar con un token guardado, una sola petición a `GET /users/me` valida el token y recupera el perfil.
- **Cierre de sesión:** elimina el token y los datos del usuario.
- **Rutas protegidas:** `/` solo es accesible con sesión (`ProtectedRoute`). Un usuario autenticado que abra `/signin` o `/signup` es redirigido a `/`.
- **Encabezado dinámico:** muestra «Regístrate» o «Inicia sesión» al visitante, y el correo con «Cerrar sesión» al usuario autenticado.

### Aplicación

- **Carga de información:** perfil y tarjetas se obtienen de la API propia al montar la aplicación.
- **Edición del perfil y del avatar.**
- **Creación de tarjetas** con título y URL de imagen.
- **Me gusta:** dar y quitar «me gusta»; la API calcula `isLiked` para el usuario actual.
- **Eliminación de tarjetas** propias con ventana de confirmación.
- **Visualización ampliada** de imágenes.
- **Ventanas emergentes** que se cierran con el botón, haciendo clic fuera o con la tecla Esc.
- **Validación de formularios** con reglas HTML y un hook personalizado.

### Seguridad y autorización

- Todas las rutas están protegidas con JWT, excepto `/signup`, `/signin` y `/health`.
- Cada persona ve solo sus propias tarjetas, de la más reciente a la más antigua.
- Borrar una tarjeta o cambiar sus «me gusta» exige ser su dueño: `404` si no existe y `403` si es ajena, siempre antes de ejecutar la operación.
- El perfil y el avatar solo se editan desde `/users/me`.
- Ninguna respuesta incluye el hash de la contraseña, y el correo solo aparece en las respuestas dirigidas a su dueño.
- Contraseñas con hash (`bcrypt`) y limitadores de peticiones independientes en `POST /signin` y `POST /signup`.

## Tecnologías y técnicas utilizadas

### Cliente

- **React** con componentes funcionales y hooks (`useState`, `useEffect`, `useContext`).
- **TypeScript** para tipar datos de la API, props, estados y contexto.
- **React Router** (`Routes`, `Route`, `Navigate`, `Outlet`, `Link`) con rutas protegidas.
- **Context API** (`CurrentUserContext`) para usuario, sesión y acciones compartidas.
- **Vite** como herramienta de desarrollo y compilación.
- **Fetch API** y una clase `Api` con una función genérica `request<T>` que añade el token en cada petición, salvo registro e inicio de sesión.
- **Hook personalizado** `useFormValidation` y validación nativa con `setCustomValidity` para el correo.
- **CSS3** con metodología BEM.
- **Gestión inmutable del estado** con `map`, `filter` y spread.

### Servidor

- **Node.js** y **Express 5**: los errores de handlers `async` llegan solos al middleware de errores.
- **MongoDB** y **Mongoose** para modelos, validaciones y consultas, con `maxPoolSize` configurado.
- **JWT** (`jsonwebtoken`) con vigencia de 7 días y payload con solo `_id`.
- **bcrypt** para el hash de contraseñas.
- **express-rate-limit** con un limitador por ruta (`/signin` y `/signup`).
- **Operadores atómicos** (`$addToSet`, `$pull`) para gestionar los likes.
- **TypeScript** con extensión del tipo `Request` para `req.user`.
- **CORS** configurado con el origen del cliente y `trust proxy` para funcionar tras Vercel.
- **Variables de entorno** con `dotenv` para la conexión, el puerto, el origen y la clave secreta.
- **Middleware centralizado de errores** y manejo de rutas inexistentes.
- **ESLint**, **Prettier** y **EditorConfig** para la calidad y el estilo del código.

## Estructura del proyecto

```text
.
├── package.json              # Scripts de la raíz
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── vercel.json           # Rewrite a index.html para recargas
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx
│       ├── index.css
│       ├── blocks/           # Estilos por bloque (BEM)
│       ├── images/
│       ├── components/
│       │   ├── App.tsx
│       │   ├── Header/
│       │   ├── Footer/
│       │   ├── Main/         # Main, Card y Popup (NewCard, EditProfile,
│       │   │                 # EditAvatar, ImagePopup, RemoveCard)
│       │   ├── Login/
│       │   ├── Register/
│       │   ├── ProtectedRoute/
│       │   └── InfoTooltip/
│       ├── contexts/
│       │   └── CurrentUserContext.tsx
│       ├── hooks/
│       │   └── useFormValidation.ts
│       ├── types/
│       │   └── types.ts
│       └── utils/
│           ├── api.ts        # Cliente de la API propia (incluye signup y signin)
│           ├── regex.ts
│           └── constants.ts
└── server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── app.ts            # Conexión, middleware y servidor
        ├── controllers/
        ├── middleware/       # auth, limiter, errores
        ├── models/
        ├── routes/
        ├── types/            # Extensión del tipo Request (express.d.ts)
        └── utils/            # httpError, serializers, regex
```

## Arquitectura

### Cliente

El estado principal vive en `App.tsx`: usuario actual, tarjetas, ventana emergente activa, estado de carga y `InfoTooltip`. Desde ahí se hacen las peticiones del perfil y de las tarjetas, y las llamadas de registro e inicio de sesión. El perfil es un único tipo (`UserData`), que incluye el correo.

La clase `Api` lee el token de `localStorage` en cada petición, no una sola vez al crearse.

`CurrentUserContext` se provee desde `App` y expone:

| Valor                  | Descripción                             |
| ---------------------- | --------------------------------------- |
| `currentUser`          | Perfil del usuario, incluido su correo  |
| `isAuthenticated`      | Indica si hay una sesión activa         |
| `isLoading`            | Indica si se está restaurando la sesión |
| `handleLogin`          | Inicia sesión                           |
| `handleRegister`       | Registra a un usuario                   |
| `handleLogout`         | Cierra la sesión                        |
| `handleUpdateUser`     | Actualiza nombre y descripción          |
| `handleUpdateAvatar`   | Actualiza el avatar                     |
| `handleAddPlaceSubmit` | Agrega una tarjeta                      |

Las ventanas emergentes se controlan con un único estado `popup` (`PopupConfig`); cuando vale `null`, no hay ninguna abierta.

### Rutas del cliente

| Ruta      | Acceso          | Componente |
| --------- | --------------- | ---------- |
| `/`       | Solo con sesión | `Main`     |
| `/signin` | Público         | `Login`    |
| `/signup` | Público         | `Register` |

### Servidor

Arquitectura por capas (rutas, controladores, modelos y middleware). Los errores se lanzan con `throw` desde los controladores y los procesa un middleware centralizado. Todas las respuestas de error contienen únicamente el campo `message`, y los errores 500 no exponen el mensaje original ni la traza.

## API

Las rutas protegidas requieren el encabezado `Authorization: Bearer <token>`.

### Autenticación y estado

| Método | Ruta      | Auth | Descripción                               |
| ------ | --------- | ---- | ----------------------------------------- |
| POST   | `/signup` | No   | Registra un usuario (`email`, `password`) |
| POST   | `/signin` | No   | Inicia sesión y devuelve el `token`       |
| GET    | `/health` | No   | Estado del servidor                       |

### Usuarios

| Método | Ruta               | Auth | Descripción                                             |
| ------ | ------------------ | ---- | ------------------------------------------------------- |
| GET    | `/users`           | Sí   | Lista de usuarios (el correo solo en la entrada propia) |
| GET    | `/users/:_id`      | Sí   | Usuario cuyo `_id` coincide                             |
| GET    | `/users/me`        | Sí   | Perfil propio                                           |
| PATCH  | `/users/me`        | Sí   | Actualiza el perfil (`name`, `about`)                   |
| PATCH  | `/users/me/avatar` | Sí   | Actualiza el avatar (`avatar`)                          |

### Tarjetas

| Método | Ruta               | Auth | Descripción                                           |
| ------ | ------------------ | ---- | ----------------------------------------------------- |
| GET    | `/cards`           | Sí   | Tarjetas propias, de la más reciente a la más antigua |
| POST   | `/cards`           | Sí   | Crea una tarjeta (`name`, `link`)                     |
| DELETE | `/cards/:id`       | Sí   | Elimina una tarjeta propia                            |
| PUT    | `/cards/:id/likes` | Sí   | Da like a una tarjeta propia                          |
| DELETE | `/cards/:id/likes` | Sí   | Quita el like de una tarjeta propia                   |

Ejemplo de respuesta de una tarjeta:

```json
{
  "_id": "665f1c2a9b1e8a3d4c5b6a7f",
  "name": "Valle del Cocora",
  "link": "https://...",
  "owner": "6b04bf15648f9ab4cd0b1891",
  "likes": ["6b04bf15648f9ab4cd0b1891"],
  "createdAt": "2026-11-23T10:00:00.000Z",
  "isLiked": true
}
```

Al registrarse se crea automáticamente una tarjeta de bienvenida para el nuevo usuario.

## Modelos

**User**

| Campo      | Tipo   | Reglas                                          |
| ---------- | ------ | ----------------------------------------------- |
| `email`    | String | Obligatorio, único                              |
| `password` | String | Obligatorio, se guarda el hash, `select: false` |
| `name`     | String | Valor por defecto                               |
| `about`    | String | Valor por defecto                               |
| `avatar`   | String | Valor por defecto                               |

**Card**

| Campo       | Tipo                    | Reglas                         |
| ----------- | ----------------------- | ------------------------------ |
| `name`      | String                  | Obligatorio, 2 a 30 caracteres |
| `link`      | String                  | Obligatorio                    |
| `owner`     | ObjectId (ref `User`)   | Obligatorio                    |
| `likes`     | [ObjectId] (ref `User`) | Vacío por defecto              |
| `createdAt` | Date                    | Valor por defecto `Date.now`   |

## Manejo de errores del servidor

| Estatus | Cuándo ocurre                                                                                                | Respuesta de ejemplo                                             |
| ------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 400     | Faltan email o password, contraseña de menos de 8 caracteres, ID inválido o datos que no pasan la validación | `{ "message": "ID inválido" }`                                   |
| 401     | Sin token, token inválido o expirado, o credenciales incorrectas                                             | `{ "message": "Credenciales inválidas" }`                        |
| 403     | Se intenta borrar o cambiar los «me gusta» de una tarjeta ajena                                              | `{ "message": "No puedes eliminar una tarjeta que no es tuya" }` |
| 404     | No existe el usuario o la tarjeta con ese `id`, o la ruta no existe                                          | `{ "message": "Ruta GET /ruta no encontrada" }`                  |
| 409     | El correo ya está registrado                                                                                 | `{ "message": "Ese email ya está en uso" }`                      |
| 429     | Se superó el límite de peticiones de `/signin` o `/signup`                                                   | `{ "message": "Demasiados intentos..." }`                        |
| 500     | Error inesperado del servidor                                                                                | `{ "message": "Ha ocurrido un error en el servidor" }`           |

## Variables de entorno

**`server/.env`** (hay un `server/.env.example` con las mismas claves)

```text
JWT_SECRET=<cadena aleatoria de 64 caracteres hex>
MONGODB_URI=<cadena de conexión de MongoDB>
CLIENT_ORIGIN=http://localhost:3000
PORT=3001
```

**`client/.env`** (hay un `client/.env.example`)

```text
VITE_API_URL=http://localhost:3001
```

Para generar `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Requisitos previos

- [Node.js](https://nodejs.org/) y npm.
- [MongoDB](https://www.mongodb.com/) en local (`mongodb://127.0.0.1:27017`) o una cuenta de MongoDB Atlas.
- Git.

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone <URL-DEL-REPOSITORIO>
cd web_project_around_full

# 2. Instalar las dependencias de las dos mitades
npm run install:all

# 3. Crear los archivos .env a partir de los .env.example
```

Con MongoDB en marcha, abre dos terminales:

```bash
# Terminal 1: API en http://localhost:3001
npm run dev:server

# Terminal 2: aplicación en http://localhost:3000
npm run dev:client
```

### Scripts de la raíz

| Comando               | Descripción                                       |
| --------------------- | ------------------------------------------------- |
| `npm run install:all` | Instala las dependencias de `client/` y `server/` |
| `npm run dev:server`  | Inicia la API en `http://localhost:3001`          |
| `npm run dev:client`  | Inicia la aplicación en `http://localhost:3000`   |

### Scripts de cada mitad

| Comando         | Descripción                                       |
| --------------- | ------------------------------------------------- |
| `npm run dev`   | Inicia el modo desarrollo con recarga en caliente |
| `npm run build` | Compila el proyecto en la carpeta `dist`          |
| `npm run lint`  | Ejecuta ESLint sobre el proyecto                  |

## Despliegue en Vercel

Se crean dos proyectos a partir del mismo repositorio:

- **Cliente:** Root Directory `client`. Incluye `client/vercel.json` con un rewrite a `index.html` para que las recargas en rutas como `/signin` funcionen. Variable: `VITE_API_URL` con la URL del backend, sin barra final.
- **Servidor:** Root Directory `server`, con el preset **Express**. Variables: `JWT_SECRET` (distinto al de local), `MONGODB_URI` (clúster de MongoDB Atlas, con el nombre de la base en la cadena y `0.0.0.0/0` en las direcciones permitidas) y `CLIENT_ORIGIN` con la URL del frontend, sin barra final.

Después de cambiar variables de entorno hay que hacer un **Redeploy** del proyecto correspondiente.
