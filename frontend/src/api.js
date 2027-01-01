// Dirección de la API de Django (python manage.py runserver)
export const API = 'http://localhost:8000/api';

// Cabecera con el token del usuario que ha iniciado sesión,
// para las peticiones que lo necesitan (cerrar sesión, apuntarse a un partido...)
export function cabecerasConToken() {
  return { Authorization: 'Token ' + sessionStorage.getItem('token') };
}

// Guarda en el navegador lo que devuelve la API al iniciar sesión o al registrarse
export function guardarSesion(datos) {
  sessionStorage.setItem('token', datos.token);
  sessionStorage.setItem('usuario', datos.usuario);
  sessionStorage.setItem('es_admin', datos.es_admin);
}
