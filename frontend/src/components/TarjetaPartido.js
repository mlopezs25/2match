// Datos de un partido de la lista
function TarjetaPartido({ partido }) {
  const campo = partido.campo_detalle;

  // La API manda "2026-12-18" y "19:30:00"; se enseña "viernes, 18 de diciembre" y "19:30"
  const dia = new Date(`${partido.fecha}T${partido.hora}`).toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const hora = partido.hora.slice(0, 5);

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
      <p>Plazas: {partido.plazas}</p>
      <p className="creador">Organiza: {partido.creador_nombre}</p>
    </article>
  );
}

export default TarjetaPartido;
