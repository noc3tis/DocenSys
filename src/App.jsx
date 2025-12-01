import './App.css'
import Hero from './Components/VistaProfesor/Hero'
import NavBar from './Components/VistaProfesor/NavBar'
import Hero2 from './Components/VistaJefeDep/Hero2'
import NavBar2 from './Components/VistaJefeDep/NavBar2'
import Hero3 from './Components/VistaCoordinador/Hero3'
import NavBar3 from './Components/VistaCoordinador/NavBar3'
import GenerarJustificante from './Components/VistaJefeDep/GenerarJustificante'
import AltaUsuarios from './Components/VistaJefeDep/AltaUsuarios'
import LogIn from './LogIn'
import Reportes from './Components/VistaJefeDep/GenerarReportes';
import { Route, Routes } from 'react-router-dom'
import Principal from './Principal'
import GenerarCargas from './Components/VistaJefeDep/GenerarCargas'

function App() {
  return (
    <div>
    <Routes>
      <Route path='/' element={<LogIn></LogIn>}></Route>
      <Route path='/home' element={<Principal></Principal>}></Route>
      <Route path='/justificantes' element={<GenerarJustificante></GenerarJustificante>}></Route>
      <Route path='/cargas' element={<GenerarCargas></GenerarCargas>}></Route>
      <Route path='/altas' element={<AltaUsuarios></AltaUsuarios>}></Route>
      <Route path='/reportes' element={<Reportes></Reportes>}></Route>
    </Routes>
    </div>
  )
}

export default App
