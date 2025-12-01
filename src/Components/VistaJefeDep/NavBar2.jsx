import React from 'react';
import '../../NavBar.css';


const NavBar2 = ({onNavClick = () => {} }) => {
    return (
        <nav className='container'>
            <div className="logo"onClick={() => onNavClick('home')}>DOCENTESYS</div>
            <ul>
                <li className='resp'>Alta de profesores</li>
                <li className='resp'onClick={() => onNavClick('generarJustificante')}>Generar justificantes</li>
                <li className='resp'>Generar cargas academicas</li>
                <li className='resp'>Generar reportes</li>
             </ul>
             
        </nav>
    );
}

export default NavBar2;