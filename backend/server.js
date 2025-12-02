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
  console.log(' Conexión exitosa a BD. Tabla objetivo: "Profesores"');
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
    console.error(" Error SQL:", err.message);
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

  console.log(` Intentando crear usuario: "${usuario}" con password: "${contraseña}"`);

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

    console.log(` Usuario creado: ${newResult.rows[0].usuario}`);
    res.status(201).json({ mensaje: 'Usuario creado exitosamente' });

  } catch (err) {
    console.error(" Error al crear usuario:", err.message);
    res.status(500).json({ error: 'Error interno al crear usuario' });
  }
});

// --- RUTA LOGIN (POST) ---
app.post('/login', async (req, res) => {
  // El frontend envía 'contraseña' con ñ, así que la leemos así
  const { usuario, contraseña } = req.body;

  console.log(` Intento de login: "${usuario}"`);

  if (!usuario || !contraseña) {
    return res.status(400).json({ error: 'Faltan credenciales' });
  }

  try {
    // 1. Buscamos al usuario en la BD (insensible a mayúsculas/espacios)
    const query = `
        SELECT * FROM public."Profesores" 
        WHERE LOWER(TRIM(usuario)) = LOWER(TRIM($1))
    `;
    const result = await pool.query(query, [usuario]);

    // 2. Si no existe el usuario
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const profesor = result.rows[0];

    // 3. Verificar contraseña
    // NOTA: Asumimos que la columna en BD se llama 'contrasena' (sin ñ)
    if (profesor.contraseña === contraseña) {
      console.log(' Login exitoso');
      // Devolvemos éxito y datos básicos del usuario (sin la contraseña)
      res.json({ 
        mensaje: 'Bienvenido', 
        usuario: profesor.usuario,
        auth: true 
      });
    } else {
      console.log(' Contraseña incorrecta');
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

  } catch (err) {
    console.error(" Error en login:", err.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// --- RUTA NUEVA: OBTENER TODOS LOS PROFESORES (GET) ---
// Esta es la ruta que necesita tu nuevo componente GenerarReporte
app.get('/profesores', async (req, res) => {
  try {
    // Seleccionamos solo el usuario y ordenamos alfabéticamente
    const query = `SELECT usuario FROM public."Profesores" ORDER BY usuario ASC`;
    const result = await pool.query(query);

    res.json(result.rows);
  } catch (err) {
    console.error(" Error obteniendo profesores:", err.message);
    res.status(500).json({ error: 'Error al obtener la lista de profesores' });
  }
});

app.delete('/bajas', async (req, res) => {
    const { usuario } = req.body; // Recibimos el usuario a borrar
  
    console.log(` Intentando eliminar usuario: "${usuario}"`);
  
    if (!usuario) {
      return res.status(400).json({ error: 'Falta el nombre de usuario' });
    }
  
    try {
      // Usamos LOWER y TRIM para asegurar que borre "Juan" aunque escriban "juan "
      const query = `DELETE FROM public."Profesores" WHERE LOWER(TRIM(usuario)) = LOWER(TRIM($1)) RETURNING *`;
      const result = await pool.query(query, [usuario]);
  
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado, no se pudo eliminar.' });
      }
  
      console.log(` Usuario eliminado: ${usuario}`);
      res.json({ mensaje: `El usuario ${usuario} fue eliminado correctamente.` });
  
    } catch (err) {
      console.error(" Error al eliminar usuario:", err.message);
      res.status(500).json({ error: 'Error interno al eliminar usuario' });
    }
  });


app.listen(PORT, () => {
  console.log(` Server listo en http://localhost:${PORT}`);
});