// URL base del backend para la versión WEB.
// El backend corre en http://localhost:3001 y todas las rutas cuelgan de /api
// (ej: /api/login, /api/users, /api/subjects).
//
// OJO: la app MOBILE (carpeta /mobile) necesita otra URL distinta,
// con la IP de tu computadora en la red local, porque el celular no
// entiende "localhost". Esa se configura aparte en /mobile, NO acá.
export const API_BASE_URL = 'http://localhost:3001/api';