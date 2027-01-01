// Mensajes de error de un campo de un formulario.
// La API los manda en una lista, por ejemplo: ["Ya hay un usuario con ese email."]
function ErrorCampo({ mensajes }) {
  if (!mensajes) {
    return null;
  }
  return <p className="error">{mensajes.join(' ')}</p>;
}

export default ErrorCampo;
