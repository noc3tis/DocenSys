import React from 'react';
import NavBar2 from './Components/VistaJefeDep/Hero2';
import Hero2 from './Components/VistaJefeDep/NavBar2';

const Principal = () => {
    return (
        <div>
            <NavBar2></NavBar2> //La navBar2 y el hero2 corresponde a lo de jefedep, asi que no le muevan a esto
            <Hero2></Hero2> 
        </div>
    );
}

export default Principal;
