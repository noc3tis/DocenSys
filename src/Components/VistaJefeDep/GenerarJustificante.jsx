import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import './GenerarJustificante.css';
import NavBar2 from './NavBar2';

const GenerarJustificante = () => {
    const [justificanteData, setJustificanteData] = useState({
        nombreProfesor: '',
        motivo: '',
        periodo: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setJustificanteData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const generarPDF = () => {
        
        const doc = new jsPDF();

        // --- contenido del justificante ---
        
        //titulo
        doc.setFontSize(22);
        doc.text("JUSTIFICANTE OFICIAL DOCENTESYS", 105, 20, { align: "center" });
        doc.setLineWidth(0.5);
        doc.line(20, 25, 190, 25); 
        
        //info profesor
        doc.setFontSize(12);
        doc.text(`Docente: ${justificanteData.nombreProfesor}`, 20, 40);
        doc.text(`Periodo Justificado: ${justificanteData.periodo}`, 20, 50);

        //motivo/detalle
        doc.setFontSize(12);
        doc.text("Detalle y Motivo de la Justificación:", 20, 65);
        
        const textoMotivo = doc.splitTextToSize(justificanteData.motivo, 170);
        doc.text(textoMotivo, 20, 75);

        //firma
        const finalY = 75 + (textoMotivo.length * 7); // Calcula la posición Y final
        doc.text("__________________________", 105, finalY + 30, { align: "center" });
        doc.text("Firma del Jefe de Departamento", 105, finalY + 37, { align: "center" });

        //guardar pdf
        doc.save(`Justificante_${justificanteData.nombreProfesor}.pdf`);
        
        alert('Justificante generado y descargado exitosamente.'); 
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!justificanteData.nombreProfesor || !justificanteData.motivo || !justificanteData.periodo) {
            alert('ERROR: Debe llenar todos los campos para generar el justificante.');
            return;
        }

        generarPDF();
        
    };

    return (
        
        <div className="justificante-container">
        <NavBar2></NavBar2>
            <h2>Generar justificante oficial</h2>
            <form className="justificante-form" onSubmit={handleSubmit}>
                
                <div className="form-group">
                    <label htmlFor="nombreProfesor">Nombre completo del profesor:</label>
                    <input
                        type="text"
                        id="nombreProfesor"
                        name="nombreProfesor"
                        value={justificanteData.nombreProfesor}
                        onChange={handleChange}
                        placeholder="Ej: Maria Susana..."
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="periodo">Periodo de justificación (Fechas):</label>
                    <input
                        type="text"
                        id="periodo"
                        name="periodo"
                        value={justificanteData.periodo}
                        onChange={handleChange}
                        placeholder="Ej: Del 1 al 5 de diciembre de 2025"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="motivo">Detalle y motivo de la justificación:</label>
                    <textarea
                        id="motivo"
                        name="motivo"
                        rows="5"
                        value={justificanteData.motivo}
                        onChange={handleChange}
                        placeholder="Describa el motivo, actividad, o evento que justifica la ausencia o acción."
                    ></textarea>
                </div>
                
                <button type="submit" className="btn-generar">
                    Generar y descargar PDF
                </button>
            </form>
        </div>
    );
}

export default GenerarJustificante;