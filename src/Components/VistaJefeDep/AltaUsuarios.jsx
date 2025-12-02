import React, { useState } from 'react';
import './GenerarJustificante.css';
import NavBar2 from './NavBar2';

const AltaUsuarios = () => {

  // Estado para controlar el modo: 'alta' o 'baja'
  const [modo, setModo] = useState('alta'); 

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
    setMensaje(''); // Limpiar mensaje previo

    // Configuración dinámica según el modo
    const url = modo === 'alta' ? 'http://localhost:5000/altas' : 'http://localhost:5000/bajas';
    const method = modo === 'alta' ? 'POST' : 'DELETE';

    // Confirmación extra si es baja
    if (modo === 'baja') {
        const confirmar = window.confirm(`¿Estás seguro de que deseas ELIMINAR permanentemente al usuario "${formData.usuario}"?`);
        if (!confirmar) return;
    }

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        alert(modo === 'alta' ? '¡Usuario creado con éxito!' : '¡Usuario eliminado con éxito!');
        setMensaje(`Éxito: ${data.mensaje}`);
        setFormData({ usuario: '', contraseña: '' }); // Limpiar formulario
      } else {
         alert(`Error: ${data.error}`);
         setMensaje(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      alert('Error: No se pudo conectar con el servidor.');
    }
  };

  return (
    <div className="justificante-container">
      <NavBar2 />
      <h2>Gestión de Profesores</h2>
      
      <div className="justificante-form" style={{maxWidth: '500px'}}>
        
        {/* --- SELECTOR DE MODO (TABS) --- */}
        <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '1px solid #ccc' }}>
            <button 
                type="button"
                onClick={() => { setModo('alta'); setMensaje(''); }}
                style={{
                    flex: 1,
                    padding: '10px',
                    cursor: 'pointer',
                    background: modo === 'alta' ? '#007bff' : '#f8f9fa',
                    color: modo === 'alta' ? 'white' : '#333',
                    border: 'none',
                    fontWeight: 'bold',
                    borderTopLeftRadius: '5px'
                }}
            >
                Dar de Alta (Crear)
            </button>
            <button 
                type="button"
                onClick={() => { setModo('baja'); setMensaje(''); }}
                style={{
                    flex: 1,
                    padding: '10px',
                    cursor: 'pointer',
                    background: modo === 'baja' ? '#dc3545' : '#f8f9fa', // Rojo para baja
                    color: modo === 'baja' ? 'white' : '#333',
                    border: 'none',
                    fontWeight: 'bold',
                    borderTopRightRadius: '5px'
                }}
            >
                Dar de Baja (Eliminar)
            </button>
        </div>

        <form onSubmit={handleSubmit} >
            
            <h3 style={{marginTop: 0, color: modo === 'alta' ? '#007bff' : '#dc3545'}}>
                {modo === 'alta' ? 'Registrar Nuevo Profesor' : 'Eliminar Profesor'}
            </h3>

            {modo === 'baja' && (
                <div style={{backgroundColor: '#fff3cd', padding: '10px', borderRadius: '4px', marginBottom: '15px', border: '1px solid #ffeeba', color: '#856404', fontSize: '0.9em'}}>
                     Advertencia: Esta acción eliminará al profesor y su carga académica de forma permanente.
                </div>
            )}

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

            {/* Solo mostramos el campo de contraseña si es ALTA */}
            {modo === 'alta' && (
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
            )}

            <div className="flex items-center justify-between" style={{marginTop: '20px'}}>
                <button
                    type="submit"
                    className="btn-generar"
                    style={{
                        width: '100%',
                        backgroundColor: modo === 'baja' ? '#dc3545' : '#007bff', // Botón rojo si es baja
                        borderColor: modo === 'baja' ? '#dc3545' : '#007bff'
                    }}
                >
                    {modo === 'alta' ? 'Guardar Usuario' : 'Eliminar Usuario'}
                </button>
            </div>
        </form>

        {mensaje && (
            <p className={`mt-4 font-bold ${mensaje.includes('Éxito') ? 'text-green-600' : 'text-red-600'}`} style={{textAlign: 'center', padding: '10px'}}>
                {mensaje}
            </p>
        )}

      </div>
    </div>
  );
};

export default AltaUsuarios;