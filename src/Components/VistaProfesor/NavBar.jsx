import React from 'react';
import '../../NavBar.css';


const NavBar = () => {
    return (
        <nav className='container'>
            <ul>
                <li className='resp'>Actualizar datos personales</li>
                <li className='resp'>Actualizar estudios</li>
                <li className='resp'>Alta de productividad</li>
             </ul>
             
        </nav>
    );
}

export default NavBar;