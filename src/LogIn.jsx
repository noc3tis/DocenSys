import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Importamos el hook de navegación
import './LogIn.css';

const LogIn = () => {
    const navigate = useNavigate(); // Hook para redirigir programáticamente

    // Estados para guardar lo que escribe el usuario
    const [credenciales, setCredenciales] = useState({
        usuario: '',
        contraseña: ''
    });

    const [error, setError] = useState('');

    // Función para actualizar el estado cuando escriben
    const handleChange = (e) => {
        setCredenciales({
            ...credenciales,
            [e.target.name]: e.target.value
        });
        // Limpiar error si el usuario empieza a escribir de nuevo
        if(error) setError('');
    };

    // Función para enviar los datos al servidor
    const handleSubmit = async (e) => {
        e.preventDefault(); // Evita que la página se recargue

        try {
            const response = await fetch('http://localhost:5000/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credenciales)
            });

            const data = await response.json();

            if (response.ok) {
                // SI EL LOGIN ES CORRECTO:
                // 1. (Opcional) Puedes guardar el usuario en localStorage
                // localStorage.setItem('usuario', data.usuario);
                
                // 2. Redirigir a Home
                navigate('/home'); 
            } else {
                // Si la contraseña o usuario están mal
                setError(data.error || 'Credenciales inválidas');
            }

        } catch (err) {
            console.error(err);
            setError('Error de conexión con el servidor');
        }
    };

    return (
        <div className="login-container">
            {/* Cambiamos a onSubmit en el form */}
            <form className="login-form-card" onSubmit={handleSubmit}>
                <h2>Inicio de sesión</h2>
                
                {/* Mensaje de error si falla el login */}
                {error && <p className="error-message" style={{color: 'red', textAlign:'center'}}>{error}</p>}

                <label>Usuario</label>
                <input 
                    name="usuario"
                    placeholder='Usuario' 
                    value={credenciales.usuario}
                    onChange={handleChange}
                    required
                />
                
                <p></p>
                
                <label>Contraseña</label>
                <input 
                    type="password" 
                    name="contraseña" // Debe coincidir con el estado
                    placeholder='Contraseña'
                    value={credenciales.contraseña}
                    onChange={handleChange}
                    required
                />
                
                <p></p>
                
                {/* Quitamos el Link, ahora es un botón tipo submit */}
                <button type="submit">Iniciar sesión</button>
            </form>
        </div>
    );
}

export default LogIn;