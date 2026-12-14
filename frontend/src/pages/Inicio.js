import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../api';

function Inicio() {
  const [estado, setEstado] = useState('comprobando...');

  // Al abrir la página se pregunta a la API si está funcionando (GET /api/)
  useEffect(() => {
    axios
      .get(`${API}/`)
      .then((res) => setEstado(res.data.estado))
      .catch(() => setEstado('sin conexión'));
  }, []);

  return (
    <div>
      <h1>Partidos de fútbol cerca de ti</h1>
      <p>Aquí saldrá la lista de partidos con sus filtros.</p>
      <p className="estado-api">Estado de la API: {estado}</p>
    </div>
  );
}

export default Inicio;
