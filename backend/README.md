# 🎓 Backend - Plataforma Educativa Educate

API REST para la gestión de una plataforma educativa con autenticación JWT y roles de usuario.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [Endpoints](#endpoints)
- [Autenticación](#autenticación)
- [Roles y Permisos](#roles-y-permisos)

## ✨ Características

- ✅ Autenticación JWT
- ✅ Sistema de roles (student, teacher, admin)
- ✅ CRUD completo de usuarios
- ✅ CRUD completo de materias (subjects)
- ✅ Inscripción de estudiantes a materias
- ✅ Encriptación de contraseñas con bcrypt
- ✅ Validaciones de datos
- ✅ Protección de rutas con middleware

## 🛠 Tecnologías

- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT** - Autenticación basada en tokens
- **bcrypt** - Encriptación de contraseñas
- **dotenv** - Variables de entorno

## 📦 Instalación

1. Clonar el repositorio
2. Instalar dependencias:

```bash
npm install
```

3. Configurar variables de entorno (ver sección [Configuración](#configuración))

4. Iniciar MongoDB (debe estar corriendo en `localhost:27017`)

5. Iniciar el servidor:

```bash
npm start
# o para desarrollo
npm run dev
```

El servidor estará disponible en `http://localhost:3001`

## ⚙️ Configuración

Crear un archivo `.env` en la raíz de `Backend/` con las siguientes variables:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/educate
JWT_SECRET=tu-secreto-super-seguro-cambiar-en-produccion
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**⚠️ Importante**: Cambiar `JWT_SECRET` por un valor seguro en producción.

## 🚀 Uso

### Autenticación

#### Registrar un usuario

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "password": "password123",
  "role": "student",
  "studentId": "2024001"
}
```

#### Iniciar sesión

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "password123"
}
```

Respuesta:
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "data": {
    "user": {
      "_id": "...",
      "name": "Juan Pérez",
      "email": "juan@example.com",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Usar el token

Incluir el token en el header `Authorization`:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📡 Endpoints

### Autenticación

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/register` | Registrar nuevo usuario | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| GET | `/api/auth/verify` | Verificar token | Sí |

### Usuarios

| Método | Ruta | Descripción | Roles |
|--------|------|-------------|-------|
| POST | `/api/users` | Crear usuario | admin |
| GET | `/api/users` | Listar todos los usuarios | admin, teacher |
| GET | `/api/users/:id` | Obtener usuario por ID | Todos |
| PUT | `/api/users/:id` | Actualizar usuario | Todos (propio perfil) |
| DELETE | `/api/users/:id` | Eliminar usuario | admin |

### Materias (Subjects)

| Método | Ruta | Descripción | Roles |
|--------|------|-------------|-------|
| POST | `/api/subjects` | Crear materia | teacher, admin |
| GET | `/api/subjects` | Listar todas las materias | Todos |
| GET | `/api/subjects/:id` | Obtener materia por ID | Todos |
| PUT | `/api/subjects/:id` | Actualizar materia | teacher, admin |
| DELETE | `/api/subjects/:id` | Eliminar materia | admin |
| POST | `/api/subjects/enroll` | Inscribir estudiante | student, admin |

#### Crear una materia

```bash
POST /api/subjects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Matemáticas Avanzadas",
  "code": "MAT201",
  "description": "Curso de matemáticas avanzadas",
  "credits": 4,
  "teacher": "id_del_profesor",
  "schedule": {
    "day": "Lunes",
    "startTime": "08:00",
    "endTime": "10:00"
  }
}
```

#### Inscribir estudiante

```bash
POST /api/subjects/enroll
Authorization: Bearer <token>
Content-Type: application/json

{
  "subjectId": "id_de_la_materia",
  "studentId": "id_del_estudiante"
}
```

## 🔐 Autenticación

El sistema utiliza **JWT (JSON Web Tokens)** para la autenticación:

1. El usuario se registra o inicia sesión
2. Recibe un token JWT
3. Debe incluir el token en el header `Authorization: Bearer <token>` para acceder a rutas protegidas
4. El token expira según `JWT_EXPIRES_IN` (por defecto 7 días)

## 👥 Roles y Permisos

### Roles disponibles

- **student**: Estudiante de la plataforma
- **teacher**: Profesor que imparte materias
- **admin**: Administrador con acceso completo

### Permisos por rol

| Acción | student | teacher | admin |
|--------|---------|---------|-------|
| Ver materias | ✅ | ✅ | ✅ |
| Inscribirse en materias | ✅ | ❌ | ✅ |
| Crear materias | ❌ | ✅ | ✅ |
| Editar materias | ❌ | ✅ | ✅ |
| Eliminar materias | ❌ | ❌ | ✅ |
| Ver todos los usuarios | ❌ | ✅ | ✅ |
| Crear usuarios | ❌ | ❌ | ✅ |
| Eliminar usuarios | ❌ | ❌ | ✅ |

## 📁 Estructura del Proyecto

```
Backend/
├── components/
│   ├── auth/
│   │   ├── auth_controller.js
│   │   ├── auth_middleware.js
│   │   ├── auth_service.js
│   │   └── routes.js
│   ├── users/
│   │   ├── user_controller.js
│   │   ├── user_model.js
│   │   ├── user_service.js
│   │   └── routes.js
│   └── subjects/
│       ├── subject_controller.js
│       ├── subject_model.js
│       ├── subject_service.js
│       └── routes.js
├── libs/
├── server.js
├── package.json
└── .env
```

## 🐛 Solución de Problemas

### Error de conexión a MongoDB

Asegúrate de que MongoDB esté corriendo:
```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
```

### Error de token inválido

- Verifica que el token esté en el header `Authorization`
- Asegúrate de incluir `Bearer ` antes del token
- Verifica que el token no haya expirado

## 📝 Notas

- El campo `studentId` es requerido solo para usuarios con rol `student`
- Las contraseñas se encriptan automáticamente con bcrypt
- Los tokens JWT contienen: `userId`, `email`, y `role`
- Todas las rutas (excepto login y register) requieren autenticación

## 🚧 Próximas Mejoras

- [ ] Validación de entrada con express-validator
- [ ] Rate limiting
- [ ] Recuperación de contraseña
- [ ] Logs estructurados
- [ ] Tests unitarios y de integración
- [ ] Documentación con Swagger
- [ ] Migración a Supabase (opcional)

## 📄 Licencia

ISC









