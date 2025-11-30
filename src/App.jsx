import './App.css'
import Hero from './Components/VistaProfesor/Hero'
import NavBar from './Components/VistaProfesor/NavBar'
import Hero2 from './Components/VistaJefeDep/Hero2'
import NavBar2 from './Components/VistaJefeDep/NavBar2'
import Hero3 from './Components/VistaCoordinador/Hero3'
import NavBar3 from './Components/VistaCoordinador/NavBar3'
import LogIn from './LogIn'
import { Route, Routes } from 'react-router-dom'
import Principal from './Principal'

function App() {
  return (
    <div>
    <Routes>
    <Route path='/' element={<LogIn></LogIn>}></Route>
    <Route path='/home' element={<Principal></Principal>}></Route>
    </Routes>
    </div>
  )
}

export default App
