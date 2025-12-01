import React, { useState } from 'react';
import NavBar2 from './Components/VistaJefeDep/NavBar2';
import Hero2 from './Components/VistaJefeDep/Hero2'; 
import GenerarJustificante from './Components/VistaJefeDep/GenerarJustificante';

const Principal = () => {
    const [vistaActual, setVistaActual] = useState('home');
    const cambiarVista = (nuevaVista) => {
        setVistaActual(nuevaVista);
    };

    const renderizarContenido = () => {
        if (vistaActual === 'home') {
            return <Hero2 />;
        } else if (vistaActual === 'generarJustificante') {
            return <GenerarJustificante />;
        }
        // otras vistas
        return <Hero2 />; // valor por defecto
    };

    return (
        <div>
            <NavBar2 onNavClick={cambiarVista} /> {/* La navBar2 y el hero2 corresponde a lo de jefedep, asi que no le muevan a esto */}
            {renderizarContenido()} 
        </div>
    );
}

export default Principal;
