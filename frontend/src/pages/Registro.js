import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, guardarSesion } from '../api';
import ErrorCampo from '../components/ErrorCampo';

// Página para crear una cuenta. Al registrarse, la sesión queda iniciada.
function Registro({ setUsuario }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repetida, setRepetida] = useState('');
  const [errores, setErrores] = useState({}); // errores de cada campo que devuelve la API
  const [error, setError] = useState(''); // error general
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrores({});
    setError('');

    // Esto solo lo puede comprobar React: a la API se le manda la contraseña una vez
    if (password !== repetida) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setEnviando(true);
    axios
      .post(`${API}/usuarios/`, { username, email, password })
      .then((res) => {
        guardarSesion(res.data);
        setUsuario(res.data.usuario);
        navigate('/');
      })
      .catch((err) => {
        setEnviando(false);
        if (!err.response) {
          setError('No se puede conectar con el servidor');
        } else if (err.response.status === 400) {
          // Datos no válidos: la API dice qué falla en cada campo
          setErrores(err.response.data);
        } else {
          setError('No se ha podido crear la cuenta');
        }
      });
  };

  return (
    <div className="formulario">
      <h1>Crear cuenta</h1>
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
        <ErrorCampo mensajes={errores.username} />
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <ErrorCampo mensajes={errores.email} />
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <ErrorCampo mensajes={errores.password} />
        <label>
          Repite la contraseña
          <input
            type="password"
            value={repetida}
            onChange={(e) => setRepetida(e.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>
          Registrarse
        </button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  );
}

export default Registro;
