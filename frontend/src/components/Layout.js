import { Link, Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, cabecerasConToken } from '../api';

// Estructura común de todas las páginas: la cabecera y, debajo, la página de cada ruta
function Layout({ usuario, setUsuario }) {
  const navigate = useNavigate();

  // Borra los datos de la sesión del navegador y lleva al login
  const borrarSesion = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('es_admin');
    setUsuario(null);
    navigate('/login');
  };

  const cerrarSesion = () => {
    axios
      .delete(`${API}/sesion/`, { headers: cabecerasConToken() })
      .then(() => borrarSesion())
      // Si el token ya no vale o no hay conexión, la sesión se cierra igualmente en el navegador
      .catch(() => borrarSesion());
  };

  return (
    <div>
      <header className="cabecera">
        <Link to="/" className="logo">
          2match
        </Link>
        <nav>
          {usuario ? (
            <div className="usuario">
              <Link to="/mis-partidos">Mis partidos</Link>
              <Link to="/crear-partido">Crear partido</Link>
              <span>Hola, {usuario}</span>
              <button onClick={cerrarSesion}>Cerrar sesión</button>
            </div>
          ) : (
            <div className="usuario">
              <Link to="/registro">Registrarse</Link>
              <Link to="/login">Iniciar sesión</Link>
            </div>
          )}
        </nav>
      </header>

      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
