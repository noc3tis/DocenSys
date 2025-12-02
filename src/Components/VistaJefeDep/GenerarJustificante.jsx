import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import './GenerarJustificante.css';
import NavBar2 from './NavBar2';
// Ajusta la ruta '../../assets/...' según donde estén tus imágenes
import logoTec from '../../assets/logoTec.png'; // O el nombre que tenga
import logoGob from '../../assets/logo2.png';
import logo2025 from '../../assets/logo3.jpeg';
import logoFooter from '../../assets/logo4.png'; // Si tienes los logos de abajo

const obtenerImagenBase64 = async (url) => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
};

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

    const generarPDF = async () => {
        let imgGob, imgTec, img2025, imgFooter;
        try {
            imgGob = await obtenerImagenBase64(logoGob);
            imgTec = await obtenerImagenBase64(logoTec);
            img2025 = await obtenerImagenBase64(logo2025);
            imgFooter = await obtenerImagenBase64(logoFooter); // Descomenta si tienes la imagen del footer
        } catch (error) {
            console.error("Error cargando imágenes", error);
            alert("Advertencia: Algunas imágenes no se pudieron cargar.");
        }

        const doc = new jsPDF();
        
        // --- 1. CONFIGURACIÓN INICIAL ---
        const margenIzq = 20;
        const margenDer = 190;
        const anchoTexto = 170;

        if (imgTec) {
            doc.addImage(imgTec, 'PNG', 15, 10, 90, 20);
        }                               

        // Logo Tec / ITL (Esquina Superior Derecha)
        // Coordenadas: x=170, y=10 | Tamaño aprox: ancho=20, alto=20 (cuadrado)
        if (imgGob) {
            doc.addImage(imgGob, 'PNG', 175, 6, 30, 23);
        }
        

        // --- 3. ENCABEZADO DERECHO ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.text("Instituto Tecnológico de La Laguna", 200, 34, { align: "right" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text("Departamento de Servicios Escolares", 200, 38, { align: "right" });

        // Fecha actual automática en formato "Torreón, Coahuila. DD de MES de AÑO"
        const fecha = new Date();
        const opcionesFecha = { year: 'numeric', month: 'long', day: 'numeric' };
        const fechaFormateada = fecha.toLocaleDateString('es-MX', opcionesFecha).toUpperCase();
        
        doc.text(`Torreón, Coahuila. ${fechaFormateada}`, 200, 46, { align: "right" });
        doc.text("Circular No. 055/2025", 200, 50, { align: "right" }); // Número de ejemplo
        doc.setFont("helvetica", "bold");
        doc.text("ASUNTO: JUSTIFICANTE", 200, 54, { align: "right" });

        // --- 4. TÍTULO CENTRAL ---
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("M E M O R A N D U M", 105, 70, { align: "center" });

        // --- 5. DESTINATARIO ---
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("A LOS INTERESADOS:", margenIzq, 90);
        // Opcional: Si quieres que sea específico como la imagen:
        // doc.text("PROFESORES DE LA CARRERA DE...", margenIzq, 90);

        // --- 6. CUERPO DEL TEXTO ---
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);

        // Construimos el párrafo similar al lenguaje oficial
        const textoCuerpo = `Por medio de la presente se hace constar que de acuerdo al reporte presentado, ${justificanteData.nombreProfesor.toUpperCase()}, docente de este Instituto, presenta la siguiente situación: ${justificanteData.motivo}.

Por lo anterior, se hace de su conocimiento que se justifican las actividades correspondientes al periodo: ${justificanteData.periodo}.

Se extiende el presente, para los fines que al interesado convengan.`;

        // Dividimos el texto para que se ajuste al ancho
        const lineasTexto = doc.splitTextToSize(textoCuerpo, anchoTexto);
        doc.text(lineasTexto, margenIzq, 105);

        // --- 7. DESPEDIDA Y FIRMA ---
        // Calculamos dónde terminó el texto para poner la firma abajo
        let yPos = 105 + (lineasTexto.length * 6) + 20;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("A T E N T A M E N T E", margenIzq, yPos);
        
        yPos += 5;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.text("Excelencia en Educación Tecnológica", margenIzq, yPos);
        yPos += 4;
        doc.text("Educación Tecnológica, Fuente de innovación.", margenIzq, yPos);

        // Línea de firma
        yPos += 30;
        // Simulamos la firma del jefe (sin la rúbrica dibujada)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        yPos += 4;
        doc.text("JEFE DEPTO. SERVICIOS ESCOLARES", margenIzq, yPos);

        // Iniciales ccp (con copia para)
        yPos += 15;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text("ccp. Archivo", margenIzq, yPos);
        yPos += 3;
        doc.text("FJCO / JRCC", margenIzq, yPos);

        // --- 8. PIE DE PÁGINA (FOOTER) ---
        // Intentamos replicar el pie de página de la imagen
        const footerY = 270;
        doc.setLineWidth(0.5);
        doc.setDrawColor(150, 0, 0); // Color vino institucional aprox
        doc.line(margenIzq, footerY, margenDer, footerY);

        if (img2025) {
            doc.addImage(img2025, 'PNG', 15, footerY + 2, 0, 20);
        } else {
            // Texto de respaldo si no hay imagen
            doc.setFont("helvetica", "bold");
            doc.text("2025", margenIzq + 5, footerY + 10);
        }

        // Logo Footer Extra (Esquina Inferior Derecha - Certificaciones)
        // Coordenadas: x=165, y=272 | Tamaño: 30x15
        if (imgFooter) {
            doc.addImage(imgFooter, 'PNG', 165, footerY + 2, 20, 15);
        }

        doc.setFontSize(6); // Letra más pequeña para que quepa
        doc.setTextColor(80); 
        doc.text("Boulevard Revolución y Avenida Instituto Tecnológico de La Laguna C.P. 27000", 105, footerY + 6, { align: "center" });
        doc.text("Torreón, Coahuila. Tel. 8717051313", 105, footerY + 9, { align: "center" });
        doc.text("e-mail: difusion@lalaguna.tecnm.mx | www.lalaguna.tecnm.mx", 105, footerY + 12, { align: "center" });

        // --- GUARDAR ---
        doc.save(`Justificante_${justificanteData.nombreProfesor}.pdf`);
        alert('Justificante generado exitosamente con formato oficial.');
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
                        placeholder="Ej: ING. JUAN PÉREZ LÓPEZ"
                        style={{textTransform: 'uppercase'}}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="periodo">Periodo de justificación:</label>
                    <input
                        type="text"
                        id="periodo"
                        name="periodo"
                        value={justificanteData.periodo}
                        onChange={handleChange}
                        placeholder="Ej: 11 DE SEPTIEMBRE DE 2025"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="motivo">Detalle / Motivo (En pocas palabras):</label>
                    <textarea
                        id="motivo"
                        name="motivo"
                        rows="5"
                        value={justificanteData.motivo}
                        onChange={handleChange}
                        placeholder="Ej: Enfermedad"
                    ></textarea>
                </div>
                
                <button type="submit" className="btn-generar">
                    Generar justificante PDF
                </button>
            </form>
        </div>
    );
}

export default GenerarJustificante;