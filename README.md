# Around The U.S. — Full Stack

Aplicación web full stack del sprint **«Alrededor de los EE.UU.» de TripleTen**. Permite registrarse, iniciar sesión y explorar una galería de lugares mediante tarjetas con imágenes y títulos. Cada usuario puede personalizar su perfil, agregar lugares, dar «me gusta» y eliminar sus propias tarjetas.

El repositorio reúne las dos mitades del proyecto:

- **`client/`**: aplicación en React + TypeScript (Vite).
- **`server/`**: API REST en Express + TypeScript con MongoDB (Mongoose).

## Funcionalidades

### Autenticación

- **Registro** de usuarios con correo y contraseña. `InfoTooltip` informa del resultado y, si fue correcto, redirige a `/signin`.
- **Inicio de sesión:** si falla, `InfoTooltip` informa del error; si es correcto, el usuario llega a `/` y el token se guarda en `localStorage`.
- **Restauración de la sesión:** al recargar con un token guardado, la sesión se recupera sin pasar por `/signin`.
- **Cierre de sesión:** elimina el token de `localStorage` y vuelve al estado de visitante.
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

## Tecnologías y técnicas utilizadas

### Cliente

- **React** con componentes funcionales y hooks (`useState`, `useEffect`, `useContext`).
- **TypeScript** para tipar datos de la API, props, estados y contexto.
- **React Router** (`Routes`, `Route`, `Navigate`, `Outlet`, `Link`) con rutas protegidas.
- **Context API** (`CurrentUserContext`) para usuario, sesión y acciones compartidas.
- **Vite** como herramienta de desarrollo y compilación.
- **Fetch API** y una clase `Api` con una función genérica `request<T>`.
- **Hook personalizado** `useFormValidation` y validación nativa con `setCustomValidity` para el correo.
- **CSS3** con metodología BEM.
- **Gestión inmutable del estado** con `map`, `filter` y spread.

### Servidor

- **Node.js** y **Express 5**: los errores de handlers `async` llegan solos al middleware de errores.
- **MongoDB** y **Mongoose** para modelos, validaciones y consultas.
- **Operadores atómicos** (`$addToSet`, `$pull`) para gestionar los likes.
- **TypeScript** con extensión del tipo `Request` para `req.user`.
- **CORS** configurado con el origen del cliente.
- **Middleware centralizado de errores** y manejo de rutas inexistentes.
- **ESLint**, **Prettier** y **EditorConfig** para la calidad y el estilo del código.

## Estructura del proyecto

```text
.
├── package.json              # Scripts de la raíz
├── README.md
├── client/
│   ├── index.html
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
│           ├── api.ts        # Cliente de la API propia
│           ├── auth.ts       # Registro, login y comprobación del token
│           └── constants.ts
└── server/
    ├── package.json
    └── src/
        ├── app.ts            # Conexión, middleware y servidor
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        └── types/            # Extensión del tipo Request (express.d.ts)
```

## Arquitectura

### Cliente

El estado principal vive en `App.tsx`: usuario actual, tarjetas, ventana emergente activa, estado de carga y `InfoTooltip`. Desde ahí se hacen las peticiones del perfil y de las tarjetas (una sola vez, al montar) y las llamadas de registro, inicio de sesión y comprobación del token.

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

Las ventanas emergentes se controlan con un único estado `popup` (`PopupConfig`); cuando vale `null`, no hay ninguna abierta. Los componentes de los popups solo contienen el manejador de envío de su formulario.

### Rutas del cliente

| Ruta      | Acceso          | Componente |
| --------- | --------------- | ---------- |
| `/`       | Solo con sesión | `Main`     |
| `/signin` | Público         | `Login`    |
| `/signup` | Público         | `Register` |

### Servidor

Arquitectura por capas (rutas, controladores, modelos y middleware). Los errores se lanzan con `throw` desde los controladores y los procesa un middleware centralizado. Todas las respuestas de error contienen únicamente el campo `message`.

## API

### Usuarios

| Método | Ruta               | Descripción                                 |
| ------ | ------------------ | ------------------------------------------- |
| GET    | `/users`           | Lista de usuarios                           |
| GET    | `/users/:id`       | Usuario cuyo `_id` coincide                 |
| POST   | `/users`           | Crea un usuario (`name`, `about`, `avatar`) |
| PATCH  | `/users/me`        | Actualiza el perfil (`name`, `about`)       |
| PATCH  | `/users/me/avatar` | Actualiza el avatar (`avatar`)              |

### Tarjetas

| Método | Ruta               | Descripción                       |
| ------ | ------------------ | --------------------------------- |
| GET    | `/cards`           | Todas las tarjetas                |
| POST   | `/cards`           | Crea una tarjeta (`name`, `link`) |
| DELETE | `/cards/:id`       | Elimina una tarjeta               |
| PUT    | `/cards/:id/likes` | Da like a una tarjeta             |
| DELETE | `/cards/:id/likes` | Quita el like de una tarjeta      |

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

### Autenticación

El registro, el inicio de sesión y la comprobación del token se hacen contra la **API de autenticación de TripleTen** desde `client/src/utils/auth.ts`. El encabezado `Authorization` con el token se envía únicamente al endpoint `/users/me` de esa API.

| Acción                 | Método | Ruta        |
| ---------------------- | ------ | ----------- |
| Registro               | `POST` | `/signup`   |
| Inicio de sesión       | `POST` | `/signin`   |
| Comprobación del token | `GET`  | `/users/me` |

El token se guarda en `localStorage` con la clave `auth-token`.

> **Nota:** mientras el servidor propio no valide el token, un middleware temporal asigna un usuario fijo a `req.user` en cada petición. Para probar, crea un usuario con `POST /users`, copia su `_id` y pégalo en el middleware de `server/src/app.ts`.

## Modelos

**User**

| Campo    | Tipo   | Reglas      |
| -------- | ------ | ----------- |
| `name`   | String | Obligatorio |
| `about`  | String | Obligatorio |
| `avatar` | String | Obligatorio |

**Card**

| Campo       | Tipo                    | Reglas                         |
| ----------- | ----------------------- | ------------------------------ |
| `name`      | String                  | Obligatorio, 2 a 30 caracteres |
| `link`      | String                  | Obligatorio                    |
| `owner`     | ObjectId (ref `User`)   | Obligatorio                    |
| `likes`     | [ObjectId] (ref `User`) | Vacío por defecto              |
| `createdAt` | Date                    | Valor por defecto `Date.now`   |

## Manejo de errores del servidor

| Estatus | Cuándo ocurre                                             | Respuesta de ejemplo                                        |
| ------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| 400     | ID inválido, cuerpo vacío o datos que no pasan validación | `{ "message": "ID inválido" }`                              |
| 401     | No hay un usuario asignado a la petición                  | `{ "message": "No autorizado" }`                            |
| 404     | No existe el usuario o la tarjeta con el `id` solicitado  | `{ "message": "No se encontró ningún usuario con ese id" }` |
| 404     | La ruta solicitada no existe                              | `{ "message": "Ruta GET /ruta no encontrada" }`             |
| 500     | Error inesperado del servidor                             | `{ "message": "Ha ocurrido un error en el servidor" }`      |

## Requisitos previos

- [Node.js](https://nodejs.org/) y npm.
- [MongoDB](https://www.mongodb.com/) en ejecución en `mongodb://127.0.0.1:27017`.
- Git.

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone <URL-DEL-REPOSITORIO>
cd web_project_around_full

# 2. Instalar las dependencias de las dos mitades
npm run install:all
```

Con MongoDB en marcha, abre dos terminales:

```bash
# Terminal 1: API en http://localhost:3001
npm run dev:server

# Terminal 2: aplicación en http://localhost:3000
npm run dev:client
```

Las dos mitades pueden funcionar al mismo tiempo. El servidor tiene configurado CORS con el origen del cliente (`http://localhost:3000`).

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
