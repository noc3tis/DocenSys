import express from 'express';
import pg from 'pg';
import cors from 'cors';

const { Pool } = pg;
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'DocenSys',
  password: 'gears235',
  port: 5432,
});

pool.connect((err) => {
  if (err) return console.error('Error conectando:', err.stack);
  console.log('✅ Conexión exitosa a BD. Tabla objetivo: "Profesores"');
});

// --- RUTA BUSCAR (GET) - (Esta la dejamos igual por si la usas en otro lado) ---
app.get('/cargas', async (req, res) => {
  const { usuario } = req.query; 
  if (!usuario) return res.status(400).json({ error: 'Falta usuario' });

  try {
    const query = `SELECT * FROM public."Profesores" WHERE LOWER(TRIM(usuario)) = LOWER(TRIM($1))`;
    const result = await pool.query(query, [usuario]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Profesor no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error SQL:", err.message);
    res.status(500).send('Error buscando profesor');
  }
});

// --- RUTA GUARDAR CARGA (PUT) ---
app.put('/cargas', async (req, res) => {
  const { usuario, carga } = req.body; 
  try {
    const query = `UPDATE public."Profesores" SET carga_academica = $1 WHERE LOWER(TRIM(usuario)) = LOWER(TRIM($2)) RETURNING *`;
    const values = [carga, usuario];
    const result = await pool.query(query, values);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Carga actualizada', profesor: result.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error al actualizar');
  }
});

// --- RUTA DAR DE ALTA (POST) ---
// CORRECCIÓN: La ruta ahora es '/altas' para coincidir con tu React
app.post('/altas', async (req, res) => {
  
  // CORRECCIÓN: Leemos 'contraseña' (con ñ) porque así lo manda tu formulario
  const { usuario, contraseña } = req.body;

  console.log(`📝 Intentando crear usuario: "${usuario}" con password: "${contraseña}"`);

  if (!usuario || !contraseña) {
    return res.status(400).json({ error: 'Faltan datos (usuario o contraseña)' });
  }

  try {
    // 1. Verificar si existe
    const checkQuery = `SELECT * FROM public."Profesores" WHERE LOWER(TRIM(usuario)) = LOWER(TRIM($1))`;
    const checkResult = await pool.query(checkQuery, [usuario]);

    if (checkResult.rows.length > 0) {
      return res.status(409).json({ error: 'El usuario ya existe' });
    }

    // 2. Insertar
    // Asumo que en la Base de Datos la columna se llama 'contrasena' (sin ñ) o 'password'
    // Si tu columna en BD se llama diferente, cambia 'contrasena' aquí abajo.
    const insertQuery = `
      INSERT INTO public."Profesores" (usuario, contraseña, carga_academica)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    // Pasamos la variable 'contraseña' que recibimos del front
    const values = [usuario, contraseña, ""]; 

    const newResult = await pool.query(insertQuery, values);

    console.log(`✅ Usuario creado: ${newResult.rows[0].usuario}`);
    res.status(201).json({ mensaje: 'Usuario creado exitosamente' });

  } catch (err) {
    console.error("❌ Error al crear usuario:", err.message);
    res.status(500).json({ error: 'Error interno al crear usuario' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server listo en http://localhost:${PORT}`);
});