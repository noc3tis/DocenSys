import React from 'react';
import '../../NavBar.css';
import {Link} from 'react-router-dom';



const NavBar2 = ({onNavClick = () => {} }) => {
    return (
        <nav className='container'>
            <div className="logo"onClick={() => onNavClick('home')}>DOCENTESYS</div>
            <ul>
                <Link to='/altas'><li className='resp'>Alta de profesores</li></Link>
                <Link to='/justificantes'><li className='resp'>Generar justificantes</li></Link>
                <Link to='/cargas'><li className='resp'>Generar cargas academicas</li></Link>
                <Link to='/reportes'><li className='resp'>Generar reportes</li></Link>
             </ul>
             
        </nav>
    );
}

export default NavBar2;