import React, { useState } from 'react';
import './GenerarJustificante.css';
import NavBar2 from './NavBar2';

const AltaUsuarios = () => {

  const [formData, setFormData] = useState({
    usuario: '',
    contraseña: ''
  });

  const [mensaje, setMensaje] = useState('');


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      
      const response = await fetch('http://localhost:5000/altas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('¡Usuario creado con éxito!');
        
        setFormData({ usuario: '', contraseña: '' });
      } else {
         alert('Error al crear usuario.');
      }
    } catch (error) {
       alert('Error de conexión:', error);
      alert('Error: No se pudo conectar con el servidor.');
    }
  };

  return (
    <div className="justificante-container">
        <NavBar2></NavBar2>
      <h2>Alta de profesores</h2>  
      <form className="justificante-form" onSubmit={handleSubmit} >
        
        <div className="form-group">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Nombre de usuario:
          </label>
          <input
            type="text"
            name="usuario"
            value={formData.usuario}
            onChange={handleChange}
            required
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Ej: juan.perez"
          />
        </div>

        <div className="form-group">
          <label>
            Contraseña:
          </label>
          <input
            type="password"
            name="contraseña"
            value={formData.contraseña}
            onChange={handleChange}
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="btn-generar"
          >
            Guardar usuario
          </button>
        </div>
      </form>

      {mensaje && (
        <p className={`mt-4 font-bold ${mensaje.includes('éxito') ? 'text-green-600' : 'text-red-600'}`}>
          {mensaje}
        </p>
      )}
    </div>
  );
};

export default AltaUsuarios;