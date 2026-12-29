import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../api';
import TarjetaPartido from '../components/TarjetaPartido';

// Página de inicio: los partidos de hoy en adelante, con filtros por fecha y por zona
function Partidos({ usuario }) {
  const [partidos, setPartidos] = useState([]);
  const [zonas, setZonas] = useState([]);
  const [fecha, setFecha] = useState('');
  const [zona, setZona] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Las zonas del desplegable salen de los campos. Solo se piden una vez, al abrir la página.
  useEffect(() => {
    axios
      .get(`${API}/campos/`)
      .then((res) => {
        const todas = res.data.map((campo) => campo.zona);
        // Varios campos pueden ser de la misma zona: se deja cada zona una sola vez
        setZonas(todas.filter((z, i) => todas.indexOf(z) === i).sort());
      })
      .catch(() => setZonas([]));
  }, []);

  // Los partidos se piden al abrir la página y cada vez que cambia un filtro
  useEffect(() => {
    // URLSearchParams escribe bien los espacios y las tildes de la zona en la dirección
    const filtros = new URLSearchParams({ fecha, zona });

    setCargando(true);
    setError('');
    axios
      .get(`${API}/partidos/?${filtros}`)
      .then((res) => {
        setPartidos(res.data);
        setCargando(false);
      })
      .catch(() => {
        setError('No se han podido cargar los partidos');
        setCargando(false);
      });
  }, [fecha, zona]);

  // Cambia en la lista solo el partido en el que el usuario se ha apuntado o desapuntado
  const cambiarPartido = (nuevo) => {
    setPartidos((actuales) => actuales.map((p) => (p.id === nuevo.id ? nuevo : p)));
  };

  const quitarFiltros = () => {
    setFecha('');
    setZona('');
  };

  const hayFiltros = fecha !== '' || zona !== '';

  return (
    <div>
      <h1>Partidos de fútbol cerca de ti</h1>

      <div className="filtros">
        <label>
          Fecha
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </label>
        <label>
          Zona
          <select value={zona} onChange={(e) => setZona(e.target.value)}>
            <option value="">Todas</option>
            {zonas.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </label>
        {hayFiltros && <button onClick={quitarFiltros}>Quitar filtros</button>}
      </div>

      {cargando && <p>Cargando partidos...</p>}
      {error && <p className="error">{error}</p>}

      {!cargando && !error && partidos.length === 0 && (
        <p>{hayFiltros ? 'No hay partidos con esos filtros.' : 'Todavía no hay partidos.'}</p>
      )}

      {!cargando && !error && (
        <div className="lista-partidos">
          {partidos.map((partido) => (
            <TarjetaPartido
              key={partido.id}
              partido={partido}
              usuario={usuario}
              alCambiar={cambiarPartido}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Partidos;
