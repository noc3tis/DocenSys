import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import NavBar2 from './NavBar2';
import './GenerarCargas.css';

const GenerarCargas = () => {
    const [busqueda, setBusqueda] = useState('');
    const [profesorActual, setProfesorActual] = useState(null);
    const [materiasSeleccionadas, setMateriasSeleccionadas] = useState([]);
    const [mensaje, setMensaje] = useState({ text: '', type: '' });
    
    // NUEVO ESTADO: Periodo seleccionado
    const [periodo, setPeriodo] = useState('ENERO - JUNIO');

    const materiasDisponibles = [
        "Ingeniería de Software L,M,M,J,V 18:00-19:00", "Base de Datos L,M,M,J,V 12:00-13:00", "Redes L,M,M,J,V 10:00-11:00", 
        "Conmutación L,M,M,J,V 09:00-10:00", "Programación Web L,M,M,J,V 13:00-14:00", "Estructura de Datos L,M,M,J,V 12:00-13:00", 
        "Inteligencia Artificial L,M,M,J 11:00-12:00", "Matemáticas Discretas L,M,M,J 10:00-11:00", "Sistemas Operativos L,M,M,J 15:00-16:00",
        "Tutoría V 12:00-13:00", "Gestión de Proyectos L,M,M,J 17:00-18:00 V 16:00-18:00", "Ética L,M,M,J 11:00-12:00"
    ];

    const parseMateria = (materiaString) => {
        let rowData = {
            nombre: materiaString,
            lunes: '', martes: '', miercoles: '', jueves: '', viernes: ''
        };
        const matchDias = materiaString.match(/\s([L,M,J,V,S]+)\s/); 
        if (matchDias) {
            rowData.nombre = materiaString.substring(0, matchDias.index).trim();
        }
        const regexHorarios = /([L,M,J,V,S,]+)\s+(\d{1,2}:\d{2}-\d{1,2}:\d{2})/g;
        let match;
        while ((match = regexHorarios.exec(materiaString)) !== null) {
            const diasStr = match[1]; 
            const horaStr = match[2]; 
            if (diasStr.includes('L')) rowData.lunes = horaStr;
            if (diasStr.includes('J')) rowData.jueves = horaStr;
            if (diasStr.includes('V')) rowData.viernes = horaStr;
            const mCount = (diasStr.match(/M/g) || []).length;
            if (mCount === 2) {
                rowData.martes = horaStr;
                rowData.miercoles = horaStr;
            } else if (mCount === 1) {
                rowData.martes = horaStr; 
            }
        }
        return rowData;
    };

    const imprimirHorario = () => {
        try {
            if (materiasSeleccionadas.length === 0) {
                alert("Selecciona materias antes de imprimir.");
                return;
            }

            const doc = new jsPDF({ orientation: 'landscape' });
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            // --- ENCABEZADO DE TEXTO ---
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("INSTITUTO TECNOLÓGICO DE LA LAGUNA", pageWidth / 2, 20, { align: "center" });
            doc.setFontSize(10);
            doc.text("DIVISIÓN DE ESTUDIOS PROFESIONALES", pageWidth / 2, 26, { align: "center" });

            const fecha = new Date();
            // Usamos el periodo seleccionado por el usuario y el año actual
            const textoPeriodo = `${periodo} ${fecha.getFullYear()}`;
            
            doc.setFontSize(11);
            doc.text(`CARGA ACADÉMICA DE LA CARRERA DE: INGENIERÍA EN SISTEMAS`, 15, 45);
            doc.text(`PERIODO: ${textoPeriodo}`, pageWidth - 15, 45, { align: "right" });

            // --- PREPARAR DATOS PARA LA TABLA ---
            const tableBody = materiasSeleccionadas.map((materiaRaw) => {
                const parsed = parseMateria(materiaRaw);
                return [
                    "", // Clave Oficial / Grupo
                    "35", // Lim Alumnos
                    parsed.nombre, // Nombre Materia
                    "5", // Créditos
                    parsed.lunes, 
                    parsed.martes, 
                    parsed.miercoles, 
                    parsed.jueves, 
                    parsed.viernes, 
                    "", // Sábado
                    "AA6", // Aula
                    profesorActual?.usuario?.toUpperCase() || "DOCENTE" // Maestro
                ];
            });

            // --- TABLA GENERADA (ESTRUCTURA SIMPLIFICADA) ---
            autoTable(doc, {
                startY: 50,
                head: [
                    [
                        { content: 'CLAVE OFICIAL Y\nGRUPO\n(PARALELO)', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } },
                        { content: 'LIM.\nALUMNOS', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } },
                        { content: 'NOMBRE DE LA ASIGNATURA', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } }, // Ahora ocupa 2 filas
                        { content: 'CRÉDITOS', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } }, // Ahora ocupa 2 filas
                        { content: 'H O R A R I O', colSpan: 6, styles: { halign: 'center', valign: 'middle' } },
                        { content: 'AULA', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } },
                        { content: 'MAESTRO', rowSpan: 2, styles: { valign: 'middle', halign: 'center' } }
                    ],
                    [
                        // Segunda fila solo contiene los días, ya que las otras columnas tienen rowSpan=2
                        { content: 'LUNES', styles: { halign: 'center' } },
                        { content: 'MARTES', styles: { halign: 'center' } },
                        { content: 'MIERCOLES', styles: { halign: 'center' } },
                        { content: 'JUEVES', styles: { halign: 'center' } },
                        { content: 'VIERNES', styles: { halign: 'center' } },
                        { content: 'SABADO', styles: { halign: 'center' } }
                    ]
                ],
                body: tableBody,
                theme: 'grid',
                styles: {
                    fontSize: 7,
                    cellPadding: 1.5,
                    lineColor: [0, 0, 0],
                    lineWidth: 0.1,
                    textColor: [0, 0, 0],
                    valign: 'middle'
                },
                headStyles: {
                    fillColor: [255, 255, 255],
                    textColor: [0, 0, 0],
                    fontStyle: 'bold',
                    lineWidth: 0.1,
                    lineColor: [0, 0, 0]
                },
                columnStyles: {
                    0: { cellWidth: 20 }, // Clave Oficial
                    1: { cellWidth: 15 }, // Lim Alumnos
                    2: { cellWidth: 60 }, // Nombre (Más ancho)
                    3: { cellWidth: 15 }, // Créditos
                    4: { cellWidth: 13 }, // L
                    5: { cellWidth: 13 }, // M
                    6: { cellWidth: 13 }, // M
                    7: { cellWidth: 13 }, // J
                    8: { cellWidth: 13 }, // V
                    9: { cellWidth: 13 }, // S
                    10: { cellWidth: 12 }, // Aula
                    11: { cellWidth: 'auto' } // Maestro
                },
                margin: { left: 15, right: 15 }
            });

            // --- FIRMAS Y FOOTER ---
            let finalY = doc.lastAutoTable.finalY + 30;
            if (finalY > pageHeight - 30) {
                doc.addPage();
                finalY = 40;
            }
            
            doc.setFont("helvetica", "bold");
            doc.setLineWidth(0.5);
            doc.line(pageWidth / 2 - 40, finalY, pageWidth / 2 + 40, finalY); 
            doc.text("JEFE DEPTO. ACADÉMICO", pageWidth / 2, finalY + 5, { align: "center" });

            const footerY = pageHeight - 15;

            doc.setFontSize(6); 
            doc.setFont("helvetica", "normal");
            doc.setTextColor(80); 
            doc.text("Boulevard Revolución y Avenida Instituto Tecnológico de La Laguna C.P. 27000", pageWidth / 2, footerY - 5, { align: "center" });
            doc.text("Torreón, Coahuila. Tel. 8717051313", pageWidth / 2, footerY - 2, { align: "center" });
            doc.text("e-mail: difusion@lalaguna.tecnm.mx | www.lalaguna.tecnm.mx", pageWidth / 2, footerY + 1, { align: "center" });

            doc.save(`Carga_${profesorActual?.usuario || 'temp'}.pdf`);

        } catch (error) {
            console.error("Error al generar PDF:", error);
            alert("Error al generar el PDF: " + error.message);
        }
    };

    // --- FUNCIONES DE INTERFAZ ---
    const buscarProfesor = async (e) => {
        e.preventDefault();
        setMensaje({ text: '', type: '' });
        if (!busqueda.trim()) {
            setMensaje({ text: 'Por favor ingresa un usuario.', type: 'error' });
            return;
        }
        try {
            const response = await fetch(`http://localhost:5000/cargas?usuario=${encodeURIComponent(busqueda)}`);
            if (response.ok) {
                const data = await response.json();
                setProfesorActual(data);
                if (data.carga_academica) {
                    setMateriasSeleccionadas(data.carga_academica.split(', '));
                    setMensaje({ text: `Carga actual cargada.`, type: 'success' });
                } else {
                    setMateriasSeleccionadas([]);
                    setMensaje({ text: 'Usuario encontrado. Seleccione materias.', type: 'success' });
                }
            } else {
                setProfesorActual(null);
                setMensaje({ text: 'Error: Profesor no encontrado.', type: 'error' });
            }
        } catch (error) {
            console.error(error);
            setMensaje({ text: 'Error de conexión.', type: 'error' });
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
                body: JSON.stringify({ usuario: profesorActual.usuario, carga: cargaTexto })
            });
            if (response.ok) {
                alert("¡Éxito! Carga académica guardada.");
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
            <NavBar2 />
            <h2>Generar carga académica</h2>
            <div className="justificante-form" style={{maxWidth: '800px'}}> 
                {!profesorActual && (
                    <form onSubmit={buscarProfesor}>
                        <div className="form-group">
                            <label>Ingrese Usuario del Profesor:</label>
                            <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Ej: juan.perez" />
                        </div>
                        <button type="submit" className="btn-generar">Buscar Profesor</button>
                    </form>
                )}

                {profesorActual && (
                    <div>
                        <div className="info-profesor">
                            <h3 style={{marginTop:0, borderBottom: '2px solid #eee', paddingBottom: '10px'}}>
                                Docente: <span style={{color: '#0069d9'}}>{profesorActual.usuario}</span>
                            </h3>
                            
                            {/* SELECTOR DE PERIODO */}
                            <div className="form-group" style={{marginTop: '15px', marginBottom: '20px'}}>
                                <label style={{display: 'block', marginBottom: '5px', fontWeight: 'bold'}}>Seleccione Periodo:</label>
                                <select 
                                    value={periodo} 
                                    onChange={(e) => setPeriodo(e.target.value)}
                                    style={{
                                        width: '100%', 
                                        padding: '10px', 
                                        borderRadius: '4px', 
                                        border: '1px solid #ccc',
                                        fontSize: '14px'
                                    }}
                                >
                                    <option value="ENERO - JUNIO">ENERO - JUNIO</option>
                                    <option value="AGOSTO - DICIEMBRE">AGOSTO - DICIEMBRE</option>
                                </select>
                            </div>

                            <p>Selecciona las materias a impartir este semestre:</p>
                        </div>

                        <div className="materias-grid">
                            {materiasDisponibles.map((materia) => (
                                <button key={materia} type="button"
                                    className={`materia-btn ${materiasSeleccionadas.includes(materia) ? 'selected' : ''}`}
                                    onClick={() => toggleMateria(materia)}>
                                    {materia}
                                    {materiasSeleccionadas.includes(materia) && <span style={{marginLeft:'5px'}}>✓</span>}
                                </button>
                            ))}
                        </div>

                        <p style={{textAlign: 'center', marginBottom:'20px', color:'#555', fontSize: '1.1em'}}>
                            Materias asignadas: <strong>{materiasSeleccionadas.length}</strong>
                        </p>

                        <div className="botones-accion">
                            <button className="btn-generar btn-secundario" onClick={() => {
                                setProfesorActual(null); setBusqueda(''); setMateriasSeleccionadas([]); setMensaje({ text: '', type: '' });
                            }}>Salir</button>
                            <button className="btn-generar" onClick={guardarCarga}>Guardar carga</button>
                            {materiasSeleccionadas.length > 0 && (
                                <button className="btn-generar btn-imprimir" onClick={imprimirHorario}>Imprimir horario</button>
                            )}
                        </div>
                    </div>
                )}
                {mensaje.text && (
                    <div style={{marginTop: '25px', padding: '15px', borderRadius: '4px', textAlign: 'center', fontWeight:'bold',
                        backgroundColor: mensaje.type === 'error' ? '#f8d7da' : '#d4edda', color: mensaje.type === 'error' ? '#721c24' : '#155724',
                        border: `1px solid ${mensaje.type === 'error' ? '#f5c6cb' : '#c3e6cb'}`}}>
                        {mensaje.text}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GenerarCargas;