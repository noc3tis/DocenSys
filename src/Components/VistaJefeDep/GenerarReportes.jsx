import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import './GenerarJustificante.css'; 
import NavBar2 from './NavBar2'; 

const GenerarReporte = () => {

    const [reporteData, setReporteData] = useState({
        comentario: '',
    });

    
    const [profesores, setProfesores] = useState([]);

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

    const generarPDF = () => {
        const doc = new jsPDF();
        
        
        doc.setFontSize(22);
        doc.text("REPORTE DE PROFESORES - DOCENSYS", 105, 20, { align: "center" });
        doc.setLineWidth(0.5);
        doc.line(20, 25, 190, 25); 
        
       
        doc.setFontSize(10);
        const fecha = new Date().toLocaleDateString();
        doc.text(`Fecha de emisión: ${fecha}`, 20, 35);
        doc.text(`Total de profesores listados: ${profesores.length}`, 20, 40);

       
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text("Comentarios / Detalles del Reporte:", 20, 55);
        
        doc.setFont(undefined, 'normal');
    
        const textoComentario = doc.splitTextToSize(reporteData.comentario, 170);
        doc.text(textoComentario, 20, 65);

    
        let yPos = 65 + (textoComentario.length * 7) + 10; 
        
        doc.setFont(undefined, 'bold');
        doc.text("Lista de Docentes Registrados:", 20, yPos);
        yPos += 10;
        
        doc.setFont(undefined, 'normal');
        
       
        profesores.forEach((prof, index) => {
            
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }

            const textoLinea = `${index + 1}. ${prof.usuario}`;
            doc.text(textoLinea, 20, yPos);
            yPos += 8; 
        });

        
        if (yPos > 240) {
            doc.addPage();
            yPos = 40;
        } else {
            yPos += 30;
        }
        
        doc.text("__________________________", 105, yPos, { align: "center" });
        doc.text("Firma del Jefe de Departamento", 105, yPos + 7, { align: "center" });

        // Guardar PDF
        doc.save(`Reporte_Profesores_${fecha.replace(/\//g, '-')}.pdf`);
        alert('Reporte generado exitosamente.'); 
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
        <NavBar2></NavBar2>
            <h2>Generar Reporte de Departamento</h2>
            
            <form className="justificante-form" onSubmit={handleSubmit}>
                
                
                <p style={{textAlign: 'center', marginBottom: '15px', color: '#666'}}>
                    {profesores.length > 0 
                        ? ` Se incluirán ${profesores.length} profesores en el archivo.` 
                        : "  Cargando lista de profesores..."}
                </p>

                <div className="form-group">
                    <label htmlFor="comentario">Comentarios del reporte:</label>
                    <textarea
                        id="comentario"
                        name="comentario"
                        rows="6"
                        value={reporteData.comentario}
                        onChange={handleChange}
                        placeholder="Escriba aquí las observaciones generales para este reporte..."
                    ></textarea>
                </div>
                
                <button type="submit" className="btn-generar">
                    Generar reporte 
                </button>
            </form>
        </div>
    );
}

export default GenerarReporte;