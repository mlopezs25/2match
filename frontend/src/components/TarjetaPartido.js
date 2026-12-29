import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, cabecerasConToken } from '../api';

// Datos de un partido de la lista, con el botón para apuntarse o desapuntarse.
// alCambiar avisa a la página con los datos nuevos del partido.
function TarjetaPartido({ partido, usuario, alCambiar }) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const campo = partido.campo_detalle;
  const momento = new Date(`${partido.fecha}T${partido.hora}`);

  // La API manda "2026-12-18" y "19:30:00"; se enseña "viernes, 18 de diciembre" y "19:30"
  const dia = momento.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const hora = partido.hora.slice(0, 5);

  const haEmpezado = momento <= new Date();
  const completo = partido.plazas_libres <= 0;
  const apuntado = partido.jugadores.some((jugador) => jugador.usuario_nombre === usuario);

  // Vuelve a pedir el partido, para enseñar las plazas y los jugadores que hay ahora mismo
  const recargar = () => {
    axios
      .get(`${API}/partidos/${partido.id}/`)
      .then((res) => {
        alCambiar(res.data);
        setEnviando(false);
      })
      .catch(() => {
        setError('No se ha podido actualizar el partido');
        setEnviando(false);
      });
  };

  const mostrarError = (err) => {
    if (!err.response) {
      setError('No se puede conectar con el servidor');
      setEnviando(false);
    } else if (err.response.status === 401) {
      setError('Tu sesión ya no es válida. Ciérrala y vuelve a entrar.');
      setEnviando(false);
    } else {
      // Por ejemplo, un 409 si otra persona ha ocupado la última plaza mientras tanto
      setError(err.response.data.error || 'No se ha podido completar la acción');
      recargar();
    }
  };

  const apuntarse = () => {
    setEnviando(true);
    setError('');
    axios
      .post(`${API}/partidos/${partido.id}/inscripciones/`, {}, { headers: cabecerasConToken() })
      .then((res) => {
        // La API devuelve el partido ya actualizado
        alCambiar(res.data);
        setEnviando(false);
      })
      .catch(mostrarError);
  };

  const desapuntarse = () => {
    setEnviando(true);
    setError('');
    axios
      .delete(`${API}/partidos/${partido.id}/inscripciones/`, { headers: cabecerasConToken() })
      // Al borrar, la API no devuelve datos (204), así que hay que pedir el partido otra vez
      .then(() => recargar())
      .catch(mostrarError);
  };

  return (
    <article className="tarjeta">
      <h2>
        Fútbol {partido.tipo} en {campo.nombre}
      </h2>
      <p>
        {dia} a las {hora}
      </p>
      <p>
        {campo.direccion} ({campo.zona}) ·{' '}
        <a href={campo.enlace_maps} target="_blank" rel="noreferrer">
          Ver en Maps
        </a>
      </p>
      <p>
        Plazas libres: {partido.plazas_libres} de {partido.plazas}
      </p>
      {partido.jugadores.length > 0 && (
        <p>Apuntados: {partido.jugadores.map((jugador) => jugador.usuario_nombre).join(', ')}</p>
      )}
      <p className="creador">Organiza: {partido.creador_nombre}</p>

      <div className="inscripcion">
        {haEmpezado && <span>El partido ya ha empezado</span>}

        {!haEmpezado && !usuario && !completo && (
          <Link to="/login">Inicia sesión para apuntarte</Link>
        )}

        {!haEmpezado && apuntado && (
          <button className="desapuntarse" onClick={desapuntarse} disabled={enviando}>
            Desapuntarse
          </button>
        )}

        {!haEmpezado && usuario && !apuntado && !completo && (
          <button onClick={apuntarse} disabled={enviando}>
            Apuntarse
          </button>
        )}

        {!haEmpezado && !apuntado && completo && <span>Completo</span>}
      </div>

      {error && <p className="error">{error}</p>}
    </article>
  );
}

export default TarjetaPartido;
