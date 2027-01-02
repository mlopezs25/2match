import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API, cabecerasConToken } from '../api';
import TarjetaPartido from '../components/TarjetaPartido';

// Página con los partidos que ha creado el usuario y en los que está apuntado
function MisPartidos({ usuario }) {
  const [creados, setCreados] = useState([]);
  const [apuntado, setApuntado] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Un partido puede estar en las dos listas. Por eso, cuando el usuario se apunta o se
  // desapunta, se suma 1 a recargas y el useEffect vuelve a pedir las dos.
  const [recargas, setRecargas] = useState(0);

  useEffect(() => {
    // Solo se piden si alguien ha iniciado sesión
    if (!usuario) {
      return;
    }
    axios
      .get(`${API}/usuarios/yo/partidos/`, { headers: cabecerasConToken() })
      .then((res) => {
        setCreados(res.data.creados);
        setApuntado(res.data.apuntado);
        setError('');
        setCargando(false);
      })
      .catch((err) => {
        if (err.response && err.response.status === 401) {
          setError('Tu sesión ya no es válida. Ciérrala y vuelve a entrar.');
        } else {
          setError('No se han podido cargar tus partidos');
        }
        setCargando(false);
      });
  }, [usuario, recargas]);

  const pintarLista = (partidos) => (
    <div className="lista-partidos">
      {partidos.map((partido) => (
        <TarjetaPartido
          key={partido.id}
          partido={partido}
          usuario={usuario}
          alCambiar={() => setRecargas(recargas + 1)}
        />
      ))}
    </div>
  );

  if (!usuario) {
    return (
      <div>
        <h1>Mis partidos</h1>
        <p>
          <Link to="/login">Inicia sesión</Link> para ver tus partidos.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>Mis partidos</h1>

      {cargando && <p>Cargando partidos...</p>}
      {error && <p className="error">{error}</p>}

      {!cargando && !error && (
        <div>
          <h2>Estoy apuntado</h2>
          {apuntado.length === 0 ? (
            <p>No estás apuntado a ningún partido.</p>
          ) : (
            pintarLista(apuntado)
          )}

          <h2>Creados por mí</h2>
          {creados.length === 0 ? (
            <p>Todavía no has creado ningún partido.</p>
          ) : (
            pintarLista(creados)
          )}
        </div>
      )}
    </div>
  );
}

export default MisPartidos;
