import { Link } from 'react-router-dom';
import React from 'react';
import App from './App';
import './LogIn.css'

const LogIn = () => {
    return (
        <div className="login-container">
            <form className="login-form-card">
                <h2>Inicio de sesión</h2>
                <label>Usuario</label>
                <input placeholder='Usuario'></input>
                <p></p>
                <label>Contraseña</label>
                <input type="password" placeholder='Contraseña'></input>
                <p></p>
                <Link to={'/home'}><button>Iniciar sesión</button></Link>
            </form>
        </div>
    );
}

export default LogIn;
