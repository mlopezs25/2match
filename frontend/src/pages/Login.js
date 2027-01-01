import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, guardarSesion } from '../api';

function Login({ setUsuario }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    axios
      .post(`${API}/sesion/`, { username, password })
      .then((res) => {
        // Se guardan el token (para las siguientes peticiones) y los datos del usuario
        guardarSesion(res.data);
        setUsuario(res.data.usuario);
        navigate('/');
      })
      .catch((err) => {
        if (err.response) {
          // La API ha contestado con un error: 401 si el usuario o la contraseña no son correctos
          setError(err.response.data.error || 'No se ha podido iniciar sesión');
        } else {
          // No ha habido respuesta: Django no está arrancado o CORS no deja pasar la petición
          setError('No se puede conectar con el servidor');
        }
      });
  };

  return (
    <div className="formulario">
      <h1>Iniciar sesión</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Usuario
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Entrar</button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </div>
  );
}

export default Login;
