import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Layout from './components/Layout';
import Partidos from './pages/Partidos';
import Login from './pages/Login';
import NoEncontrada from './pages/NoEncontrada';

function App() {
  // Nombre del usuario que ha iniciado sesión, o null si no hay nadie.
  // Se lee de sessionStorage para no perder la sesión al recargar la página.
  const [usuario, setUsuario] = useState(sessionStorage.getItem('usuario'));

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout usuario={usuario} setUsuario={setUsuario} />}>
          <Route index element={<Partidos usuario={usuario} />} />
          <Route path="login" element={<Login setUsuario={setUsuario} />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
