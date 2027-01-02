# 2match

Aplicación web para encontrar y organizar partidos de fútbol amateur. Quien necesita jugadores publica su partido, y quien busca dónde jugar lo encuentra por fecha y por zona.

Proyecto de Fin de Ciclo del CFGS Desarrollo de Aplicaciones Web, curso 2026/27.

## Estado

En desarrollo para la entrega final, enero de 2027.

| Funcionalidad | API | Web |
| --- | --- | --- |
| Registro | Hecho | Hecho |
| Iniciar y cerrar sesión | Hecho | Hecho |
| Crear un partido | Hecho | Hecho |
| Buscar partidos con filtros | Hecho | Hecho |
| Apuntarse y desapuntarse | Hecho | Hecho |
| Mis partidos | Hecho | Hecho |
| Panel de administración | Pendiente | Pendiente |

Mientras no está el panel propio, los campos, los partidos y los usuarios se gestionan desde el administrador de Django.

## Tecnologías

- **Frontend:** React 19 con Create React App, React Router y axios.
- **Backend:** Python, Django 6 y Django REST Framework.
- **Base de datos:** SQLite.

![Arquitectura de 2match](docs/arquitectura.png)

## Instalación

Hace falta tener instalados Git, Python 3.12 o superior y Node.js 20 o superior.

Descargar el proyecto:

```
git clone https://github.com/mlopezs25/2match.git
cd 2match
```

### 1. API (Django)

```
cd backend
pip install django==6.0.2 djangorestframework==3.16.1 django-cors-headers==4.9.0
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

- `migrate` crea la base de datos, que no se sube al repositorio.
- `createsuperuser` pide los datos del usuario administrador.
- La API queda en http://localhost:8000/api/ y el administrador en http://localhost:8000/admin/.

### 2. Web (React)

En otra terminal, desde la carpeta del proyecto y con la API en marcha:

```
cd frontend
npm install
npm start
```

La web se abre en http://localhost:3000.

## Uso

1. Entrar en http://localhost:8000/admin/ con el usuario administrador.
2. Crear varios campos, con su zona y su enlace de Google Maps.
3. Abrir http://localhost:3000 y pulsar «Registrarse» para crear una cuenta, o «Iniciar sesión» si ya se tiene.
4. Pulsar «Crear partido» para publicar uno. En la página de inicio salen los partidos de hoy en adelante, con filtros por fecha y por zona.
5. Pulsar «Apuntarse» en un partido con plazas libres. El mismo botón sirve después para desapuntarse.
6. En «Mis partidos» salen los partidos creados y en los que se está apuntado, también los ya jugados.

## Endpoints

| Método | Dirección | Qué hace | Token |
| --- | --- | --- | --- |
| GET | `/api/` | Comprueba que la API funciona | No |
| POST | `/api/usuarios/` | Registra un usuario y devuelve su token | No |
| POST | `/api/sesion/` | Inicia sesión y devuelve el token | No |
| DELETE | `/api/sesion/` | Cierra la sesión | Sí |
| GET | `/api/campos/?zona=` | Lista los campos | No |
| GET | `/api/campos/<id>/` | Datos de un campo | No |
| GET | `/api/partidos/?fecha=&zona=` | Lista los partidos de hoy en adelante | No |
| POST | `/api/partidos/` | Crea un partido | Sí |
| GET | `/api/partidos/<id>/` | Datos de un partido y sus jugadores | No |
| POST | `/api/partidos/<id>/inscripciones/` | Apunta al usuario a un partido | Sí |
| DELETE | `/api/partidos/<id>/inscripciones/` | Desapunta al usuario de un partido | Sí |
| GET | `/api/usuarios/yo/partidos/` | Partidos creados por el usuario y en los que está apuntado | Sí |

El token se envía en la cabecera `Authorization: Token <clave>`.

## Estructura

```
backend/
  config/      ajustes y direcciones del proyecto Django
  partidos/    campos, partidos e inscripciones
  usuarios/    registro e inicio de sesión
frontend/
  src/pages/       páginas de la web
  src/components/  cabecera, tarjeta de partido y errores de formulario
docs/          diagramas
```

El diagrama de la base de datos está en [docs/diagrama-er.png](docs/diagrama-er.png).

## Ramas

- `main`: versiones entregadas.
- `develop`: une las funcionalidades terminadas.
- `feature/...` y `docs/...`: una rama por funcionalidad o documento, que se une a `develop` con un Pull Request.
