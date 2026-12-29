// Dirección de la API de Django (python manage.py runserver)
export const API = 'http://localhost:8000/api';

// Cabecera con el token del usuario que ha iniciado sesión,
// para las peticiones que lo necesitan (cerrar sesión, apuntarse a un partido...)
export function cabecerasConToken() {
  return { Authorization: 'Token ' + sessionStorage.getItem('token') };
}
