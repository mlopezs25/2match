import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, cabecerasConToken } from '../api';
import ErrorCampo from '../components/ErrorCampo';

// Página para publicar un partido en uno de los campos dados de alta
function CrearPartido({ usuario }) {
  const [campos, setCampos] = useState([]);
  const [campo, setCampo] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [tipo, setTipo] = useState(5);
  const [plazas, setPlazas] = useState(10);
  const [errores, setErrores] = useState({}); // errores de cada campo que devuelve la API
  const [error, setError] = useState(''); // error general
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  // Los campos del desplegable se piden una vez, al abrir la página
  useEffect(() => {
    axios
      .get(`${API}/campos/`)
      .then((res) => setCampos(res.data))
      .catch(() => setError('No se han podido cargar los campos'));
  }, []);

  // Al cambiar el tipo se proponen todas las plazas: dos equipos completos
  const cambiarTipo = (e) => {
    const nuevoTipo = Number(e.target.value);
    setTipo(nuevoTipo);
    setPlazas(nuevoTipo * 2);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrores({});
    setError('');
    setEnviando(true);

    axios
      .post(
        `${API}/partidos/`,
        { campo, fecha, hora, tipo, plazas },
        { headers: cabecerasConToken() }
      )
      .then(() => navigate('/'))
      .catch((err) => {
        setEnviando(false);
        if (!err.response) {
          setError('No se puede conectar con el servidor');
        } else if (err.response.status === 400) {
          // Datos no válidos: la API dice qué falla en cada campo
          setErrores(err.response.data);
        } else if (err.response.status === 401) {
          setError('Tu sesión ya no es válida. Ciérrala y vuelve a entrar.');
        } else {
          setError('No se ha podido crear el partido');
        }
      });
  };

  if (!usuario) {
    return (
      <div>
        <h1>Crear partido</h1>
        <p>
          <Link to="/login">Inicia sesión</Link> para crear un partido.
        </p>
      </div>
    );
  }

  return (
    <div className="formulario">
      <h1>Crear partido</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Campo
          <select value={campo} onChange={(e) => setCampo(e.target.value)} required>
            <option value="">Elige un campo</option>
            {campos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} ({c.zona})
              </option>
            ))}
          </select>
        </label>
        <ErrorCampo mensajes={errores.campo} />
        <label>
          Fecha
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
        </label>
        <ErrorCampo mensajes={errores.fecha} />
        <label>
          Hora
          <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} required />
        </label>
        <ErrorCampo mensajes={errores.hora} />
        <label>
          Tipo
          <select value={tipo} onChange={cambiarTipo}>
            <option value={5}>Fútbol 5</option>
            <option value={7}>Fútbol 7</option>
            <option value={11}>Fútbol 11</option>
          </select>
        </label>
        <ErrorCampo mensajes={errores.tipo} />
        <label>
          Plazas (máximo {tipo * 2})
          <input
            type="number"
            min="1"
            max={tipo * 2}
            value={plazas}
            onChange={(e) => setPlazas(e.target.value)}
            required
          />
        </label>
        <ErrorCampo mensajes={errores.plazas} />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>
          Crear partido
        </button>
      </form>
    </div>
  );
}

export default CrearPartido;
