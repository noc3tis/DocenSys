import React, { useState } from 'react';
import NavBar2 from './NavBar2';


const GenerarCargas = () => {
    const [busqueda, setBusqueda] = useState('');
    const [profesorActual, setProfesorActual] = useState(null);
    const [materiasSeleccionadas, setMateriasSeleccionadas] = useState([]);
    const [mensaje, setMensaje] = useState({ text: '', type: '' });
    
    const materiasDisponibles = [
        "Ingeniería de Software", "Base de Datos", "Redes I", 
        "Redes II", "Programación Web", "Estructura de Datos", 
        "Inteligencia Artificial", "Matemáticas Discretas", "Sistemas Operativos",
        "Tutoría", "Gestión de Proyectos", "Ética Profesional"
    ];

    const buscarProfesor = async (e) => {
        e.preventDefault();
        setMensaje({ text: '', type: '' });

        if (!busqueda.trim()) {
            setMensaje({ text: 'Por favor ingresa un usuario.', type: 'error' });
            return;
        }

        try {
            
            const response = await fetch(`http://localhost:5000/cargas?usuario=${encodeURIComponent(busqueda)}`, {
                method: 'GET', 
                headers: { 'Content-Type': 'application/json' }
                
            });

            if (response.ok) {
                const data = await response.json();
                setProfesorActual(data);
                
                if (data.carga_academica) {
                    setMateriasSeleccionadas(data.carga_academica.split(', '));
                    setMensaje({ text: `El profesor ya tiene una carga asignada: ${data.carga_academica}`, type: 'warning' });
                } else {
                    setMateriasSeleccionadas([]);
                    setMensaje({ text: 'Usuario encontrado. Seleccione las materias.', type: 'success' });
                }
            } else {
                if (busqueda === "demo") {
                    setProfesorActual({ usuario: "demo", nombre: "Profesor Demo" });
                    setMensaje({ text: 'Modo Demo: Usuario encontrado.', type: 'success' });
                } else {
                    setProfesorActual(null);
                    setMensaje({ text: 'Error: Profesor no encontrado.', type: 'error' });
                }
            }
        } catch (error) {
            console.error(error);
            setMensaje({ text: 'Error de conexión (Normal en preview).', type: 'error' });
        }
    };

    const toggleMateria = (materia) => {
        if (materiasSeleccionadas.includes(materia)) {
            setMateriasSeleccionadas(materiasSeleccionadas.filter(m => m !== materia));
        } else {
            setMateriasSeleccionadas([...materiasSeleccionadas, materia]);
        }
    };

    const guardarCarga = async () => {
        if (materiasSeleccionadas.length === 0) {
            alert("Error: Debes seleccionar al menos una materia.");
            return;
        }

        const cargaTexto = materiasSeleccionadas.join(', ');

        try {
            const response = await fetch('http://localhost:5000/cargas', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    usuario: profesorActual.usuario, 
                    carga: cargaTexto 
                })
            });

            if (response.ok) {
                alert("¡Éxito! Carga académica guardada.");
                setProfesorActual(null);
                setBusqueda('');
                setMateriasSeleccionadas([]);
                setMensaje({ text: '', type: '' });
            } else {
                alert("Error al guardar.");
            }
        } catch (error) {
            console.error(error);
            alert("Error de conexión.");
        }
    };

    return (
        <div className="justificante-container">
            
            <NavBar2></NavBar2>
            <h2>Generar Carga Académica</h2>

            <div className="justificante-form">
                {!profesorActual && (
                    <form onSubmit={buscarProfesor}>
                        <div className="form-group">
                            <label>Ingrese Usuario del Profesor:</label>
                            <input 
                                type="text" 
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Ej: juan.perez"
                            />
                        </div>
                        <button type="submit" className="btn-generar">Buscar Profesor</button>
                    </form>
                )}

                {profesorActual && (
                    <div>
                        <div className="info-profesor">
                            <h3 style={{marginTop:0}}>Asignando carga a: <strong>{profesorActual.usuario}</strong></h3>
                            <p style={{marginBottom:0}}>Selecciona las materias correspondientes:</p>
                        </div>

                        <div className="materias-grid">
                            {materiasDisponibles.map((materia) => (
                                <button
                                    key={materia}
                                    type="button"
                                    className={`materia-btn ${materiasSeleccionadas.includes(materia) ? 'selected' : ''}`}
                                    onClick={() => toggleMateria(materia)}
                                >
                                    {materia}
                                </button>
                            ))}
                        </div>

                        <p style={{textAlign: 'center', marginBottom:'20px', color:'#555'}}>
                            Materias seleccionadas: <strong>{materiasSeleccionadas.length}</strong>
                        </p>

                        <div style={{display:'flex', gap:'15px'}}>
                            <button className="btn-generar" style={{background:'#6c757d'}} onClick={() => setProfesorActual(null)}>
                                Cancelar / Buscar Otro
                            </button>
                            <button className="btn-generar" onClick={guardarCarga}>
                                Confirmar Carga
                            </button>
                        </div>
                    </div>
                )}

                {mensaje.text && (
                    <div style={{
                        marginTop: '25px', padding: '15px', borderRadius: '4px', textAlign: 'center', fontWeight:'bold',
                        backgroundColor: mensaje.type === 'error' ? '#f8d7da' : (mensaje.type === 'warning' ? '#fff3cd' : '#d4edda'),
                        color: mensaje.type === 'error' ? '#721c24' : (mensaje.type === 'warning' ? '#856404' : '#155724'),
                        border: `1px solid ${mensaje.type === 'error' ? '#f5c6cb' : (mensaje.type === 'warning' ? '#ffeeba' : '#c3e6cb')}`
                    }}>
                        {mensaje.text}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GenerarCargas;