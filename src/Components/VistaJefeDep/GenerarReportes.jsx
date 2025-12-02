import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import NavBar2 from './NavBar2';
import './GenerarCargas.css';

// --- IMPORTACIÓN DE ASSETS OFICIALES ---
import logoTec from '../../assets/logoTec.png'; 
import logoGob from '../../assets/logo2.png';
import logo2025 from '../../assets/logo3.jpeg'; 
import logoFooter from '../../assets/logo4.png'; 

// --- FUNCIÓN AUXILIAR PARA IMÁGENES ---
const obtenerImagenBase64 = async (url) => {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.warn("No se pudo cargar la imagen:", url);
        return null;
    }
};

const GenerarReporte = () => {
    const [reporteData, setReporteData] = useState({
        comentario: '',
    });

    const [profesores, setProfesores] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfesores = async () => {
            try {
                const response = await fetch('http://localhost:5000/profesores');
                if (response.ok) {
                    const data = await response.json();
                    setProfesores(data);
                } else {
                    console.error("Error al obtener la lista de profesores");
                }
            } catch (error) {
                console.error("Error de conexión:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfesores();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setReporteData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const generarPDF = async () => {
        // Bloqueamos el botón o indicamos carga si fuera necesario, aquí lo hacemos directo
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // 1. CARGAR IMÁGENES (Asíncrono)
        let imgGob, imgTec, img2025, imgFooter;
        try {
            imgGob = await obtenerImagenBase64(logoGob);
            imgTec = await obtenerImagenBase64(logoTec);
            img2025 = await obtenerImagenBase64(logo2025);
            imgFooter = await obtenerImagenBase64(logoFooter); 
        } catch (error) {
            console.error("Error cargando logos", error);
        }

        // --- CONTENIDO DEL REPORTE (Empezamos más abajo para respetar el encabezado) ---
        let yPos = 50; 

        // Título del Reporte
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("REPORTE DE PROFESORES - DOCENSYS", pageWidth / 2, yPos, { align: "center" });
        yPos += 10;

        // Datos Generales
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        const fecha = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
        doc.text(`Fecha de emisión: ${fecha}`, 20, yPos);
        doc.text(`Total de profesores activos: ${profesores.length}`, pageWidth - 20, yPos, { align: "right" });
        yPos += 10;

        // Sección de Comentarios
        doc.setFont("helvetica", "bold");
        doc.text("Observaciones / Detalles del Reporte:", 20, yPos);
        yPos += 7;
        
        doc.setFont("helvetica", "normal");
        const textoComentario = doc.splitTextToSize(reporteData.comentario || "Sin comentarios adicionales.", 170);
        doc.text(textoComentario, 20, yPos);
        
        yPos += (textoComentario.length * 6) + 10;

        // Lista de Docentes
        doc.setFont("helvetica", "bold");
        doc.text("Listado de Personal Docente:", 20, yPos);
        doc.setLineWidth(0.5);
        doc.line(20, yPos + 2, 190, yPos + 2);
        yPos += 10;

        doc.setFont("helvetica", "normal");

        profesores.forEach((prof, index) => {
            // Salto de página si llegamos al footer
            if (yPos > pageHeight - 40) {
                doc.addPage();
                yPos = 50; // Reiniciar posición respetando encabezado
                doc.setFont("helvetica", "bold");
                doc.text("Listado de Personal Docente (Cont.):", 20, yPos);
                yPos += 10;
                doc.setFont("helvetica", "normal");
            }

            const textoLinea = `${index + 1}. ${prof.usuario ? prof.usuario.toUpperCase() : 'USUARIO DESCONOCIDO'}`;
            doc.text(textoLinea, 25, yPos);
            yPos += 7;
        });

        // Firma
        if (yPos > pageHeight - 50) {
            doc.addPage();
            yPos = 50;
        } else {
            yPos += 30;
        }

        doc.setLineWidth(0.5);
        doc.line(70, yPos, 140, yPos);
        doc.setFont("helvetica", "bold");
        doc.text("Jefe de Departamento", 105, yPos + 5, { align: "center" });


        // --- APLICAR MEMBRETE A TODAS LAS PÁGINAS ---
        const totalPages = doc.internal.getNumberOfPages();

        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i); // Ir a la página i


            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("INSTITUTO TECNOLÓGICO DE LA LAGUNA", pageWidth / 2, 20, { align: "center" });
            doc.setFontSize(10);
            doc.text("DIVISIÓN DE ESTUDIOS PROFESIONALES", pageWidth / 2, 26, { align: "center" });

            // 2. FOOTER OFICIAL
            const footerY = pageHeight - 15;
            if (img2025) doc.addImage(img2025, 'PNG', 15, footerY - 10, 30, 15);
            if (imgFooter) doc.addImage(imgFooter, 'PNG', pageWidth - 30, footerY - 10, 20, 15);

            doc.setFontSize(6); 
            doc.setFont("helvetica", "normal");
            doc.setTextColor(80); 
            doc.text("Boulevard Revolución y Avenida Instituto Tecnológico de La Laguna C.P. 27000", pageWidth / 2, footerY - 5, { align: "center" });
            doc.text("Torreón, Coahuila. Tel. 8717051313", pageWidth / 2, footerY - 2, { align: "center" });
            doc.text("e-mail: difusion@lalaguna.tecnm.mx | www.lalaguna.tecnm.mx", pageWidth / 2, footerY + 1, { align: "center" });
            
            // Restaurar color negro para el contenido
            doc.setTextColor(0);
        }

        doc.save(`Reporte_Profesores_${new Date().toISOString().slice(0,10)}.pdf`);
        alert('Reporte generado exitosamente con formato oficial.'); 
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (profesores.length === 0) {
             const confirmar = window.confirm("No se han cargado profesores de la base de datos. ¿Deseas generar el reporte vacío?");
             if (!confirmar) return;
        }

        generarPDF();
    };

    return (
        <div className="justificante-container">
            <NavBar2 />
            <h2>Generar Reporte de Departamento</h2>
            
            <form className="justificante-form" style={{maxWidth: '800px'}} onSubmit={handleSubmit}>
                
                <div style={{
                    backgroundColor: '#e9ecef', 
                    padding: '15px', 
                    borderRadius: '5px', 
                    marginBottom: '20px',
                    textAlign: 'center',
                    border: '1px solid #ced4da'
                }}>
                    <h4 style={{marginTop: 0, color: '#495057'}}>Estado del Sistema</h4>
                    <p style={{margin: 0, color: '#6c757d'}}>
                        {loading 
                            ? "⏳ Cargando datos..." 
                            : `✅ Se han encontrado ${profesores.length} registros de profesores disponibles para el reporte.`}
                    </p>
                </div>

                <div className="form-group">
                    <label htmlFor="comentario" style={{fontWeight: 'bold'}}>Observaciones para el reporte:</label>
                    <textarea
                        id="comentario"
                        name="comentario"
                        rows="6"
                        value={reporteData.comentario}
                        onChange={handleChange}
                        placeholder="Escriba aquí el propósito del reporte, observaciones sobre la plantilla o cualquier nota relevante para la dirección..."
                        style={{width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc'}}
                    ></textarea>
                </div>
                
                <button type="submit" className="btn-generar" disabled={loading}>
                    {loading ? 'Cargando...' : 'Descargar Reporte PDF'}
                </button>
            </form>
        </div>
    );
}

export default GenerarReporte;