import { Link } from 'react-router-dom';

// Página para cualquier ruta que no exista (ruta "*")
function NoEncontrada() {
  return (
    <div>
      <h1>Página no encontrada</h1>
      <p>
        <Link to="/">Volver al inicio</Link>
      </p>
    </div>
  );
}

export default NoEncontrada;
